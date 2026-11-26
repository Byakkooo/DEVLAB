"""Modèles de la base SQLite (via SQLAlchemy, donc requêtes paramétrées).

Le contenu pédagogique (énoncés, indices...) est statique et vit dans `app/content`.
La base ne stocke que ce que l'étudiant produit : progression, notes, tests, journaux.
"""

from datetime import UTC, datetime

from .extensions import db


def utcnow() -> datetime:
    return datetime.now(UTC)


def iso(value: datetime | None) -> str | None:
    if value is None:
        return None
    if value.tzinfo is None:
        value = value.replace(tzinfo=UTC)
    return value.isoformat()


class ChecklistState(db.Model):
    """Case cochée de la checklist de validation d'un exercice."""

    id = db.Column(db.Integer, primary_key=True)
    exercise_slug = db.Column(db.String(64), nullable=False, index=True)
    item_key = db.Column(db.String(64), nullable=False)
    checked = db.Column(db.Boolean, default=False, nullable=False)
    # "manual" = déclaré par l'étudiant ; "auto" = validé par un test automatique.
    source = db.Column(db.String(10), default="manual", nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    __table_args__ = (db.UniqueConstraint("exercise_slug", "item_key"),)


class ExerciseState(db.Model):
    """État d'aide d'un exercice (indices dévoilés, solution demandée)."""

    exercise_slug = db.Column(db.String(64), primary_key=True)
    hints_revealed = db.Column(db.Integer, default=0, nullable=False)
    solution_revealed = db.Column(db.Boolean, default=False, nullable=False)
    opened_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class ExerciseDoc(db.Model):
    """Texte rédigé par l'étudiant (onglet Documentation, brouillon README...)."""

    id = db.Column(db.Integer, primary_key=True)
    exercise_slug = db.Column(db.String(64), nullable=False, index=True)
    section = db.Column(db.String(64), nullable=False)
    content = db.Column(db.Text, default="", nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    __table_args__ = (db.UniqueConstraint("exercise_slug", "section"),)


class CodeSnippet(db.Model):
    """Fichier du Workspace d'un exercice, modifié par l'étudiant."""

    id = db.Column(db.Integer, primary_key=True)
    exercise_slug = db.Column(db.String(64), nullable=False, index=True)
    filename = db.Column(db.String(128), nullable=False)
    language = db.Column(db.String(32), default="python", nullable=False)
    content = db.Column(db.Text, default="", nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    __table_args__ = (db.UniqueConstraint("exercise_slug", "filename"),)


class TestRun(db.Model):
    """Résultat réel d'un contrôle automatique exécuté sur une API."""

    __test__ = False  # empêche Pytest de prendre ce modèle pour une classe de test

    id = db.Column(db.Integer, primary_key=True)
    exercise_slug = db.Column(db.String(64), nullable=False, index=True)
    check_key = db.Column(db.String(64), nullable=False)
    label = db.Column(db.String(200), nullable=False)
    passed = db.Column(db.Boolean, nullable=False)
    detail = db.Column(db.Text, default="")
    target = db.Column(db.String(300), default="")
    duration_ms = db.Column(db.Float, default=0)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, index=True)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "exercise": self.exercise_slug,
            "check": self.check_key,
            "label": self.label,
            "passed": self.passed,
            "detail": self.detail,
            "target": self.target,
            "durationMs": round(self.duration_ms or 0, 1),
            "createdAt": iso(self.created_at),
        }


class Activity(db.Model):
    """Historique des actions réellement effectuées (sert à l'XP et au fil d'activité)."""

    id = db.Column(db.Integer, primary_key=True)
    kind = db.Column(db.String(32), nullable=False)
    label = db.Column(db.String(255), nullable=False)
    exercise_slug = db.Column(db.String(64))
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, index=True)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "kind": self.kind,
            "label": self.label,
            "exercise": self.exercise_slug,
            "createdAt": iso(self.created_at),
        }


class Task(db.Model):
    """Tâche ou échéance saisie par l'étudiant."""

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    due_date = db.Column(db.Date)
    done = db.Column(db.Boolean, default=False, nullable=False)
    exercise_slug = db.Column(db.String(64))
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "title": self.title,
            "dueDate": self.due_date.isoformat() if self.due_date else None,
            "done": self.done,
            "exercise": self.exercise_slug,
            "createdAt": iso(self.created_at),
        }


class AiLog(db.Model):
    """Entrée du journal d'utilisation de l'IA générative (obligatoire à l'école)."""

    id = db.Column(db.Integer, primary_key=True)
    date = db.Column(db.Date, nullable=False)
    tool = db.Column(db.String(80), nullable=False)
    exercise = db.Column(db.String(120), default="")
    request = db.Column(db.Text, nullable=False)
    proposal = db.Column(db.Text, default="")
    artifact = db.Column(db.Text, default="")
    modifications = db.Column(db.Text, default="")
    verifications = db.Column(db.Text, default="")
    tests = db.Column(db.Text, default="")
    understanding = db.Column(db.Text, default="")
    limits = db.Column(db.Text, default="")
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)

    FIELDS = (
        "tool",
        "exercise",
        "request",
        "proposal",
        "artifact",
        "modifications",
        "verifications",
        "tests",
        "understanding",
        "limits",
    )

    def to_dict(self) -> dict:
        data = {field: getattr(self, field) for field in self.FIELDS}
        data.update(
            {"id": self.id, "date": self.date.isoformat(), "createdAt": iso(self.created_at)}
        )
        return data


class ApiCheck(db.Model):
    """Vérification de disponibilité d'une API (monitoring)."""

    id = db.Column(db.Integer, primary_key=True)
    target = db.Column(db.String(64), nullable=False, index=True)
    url = db.Column(db.String(300), nullable=False)
    ok = db.Column(db.Boolean, nullable=False)
    status_code = db.Column(db.Integer)
    latency_ms = db.Column(db.Float)
    error = db.Column(db.String(300))
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, index=True)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "target": self.target,
            "url": self.url,
            "ok": self.ok,
            "statusCode": self.status_code,
            "latencyMs": round(self.latency_ms, 1) if self.latency_ms is not None else None,
            "error": self.error,
            "createdAt": iso(self.created_at),
        }


class PlaygroundRequest(db.Model):
    """Requête envoyée depuis l'API Playground (sans en-tête Authorization)."""

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), default="")
    method = db.Column(db.String(10), nullable=False)
    url = db.Column(db.String(500), nullable=False)
    params = db.Column(db.JSON, default=list)
    headers = db.Column(db.JSON, default=list)
    body = db.Column(db.Text, default="")
    status_code = db.Column(db.Integer)
    duration_ms = db.Column(db.Float)
    size_bytes = db.Column(db.Integer)
    favorite = db.Column(db.Boolean, default=False, nullable=False)
    collection = db.Column(db.String(80), default="")
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, index=True)

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "method": self.method,
            "url": self.url,
            "params": self.params or [],
            "headers": self.headers or [],
            "body": self.body or "",
            "statusCode": self.status_code,
            "durationMs": round(self.duration_ms, 1) if self.duration_ms is not None else None,
            "sizeBytes": self.size_bytes,
            "favorite": self.favorite,
            "collection": self.collection or "",
            "createdAt": iso(self.created_at),
        }
