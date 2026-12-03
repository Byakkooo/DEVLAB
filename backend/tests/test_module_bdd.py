"""Tests du module 4 (Backend et BDD) : quiz, laboratoire SQL, contrôles de routes."""

import sqlite3

import pytest

from app.services import sql_lab


def run_on_seed(sql: str):
    """Simule ce que fait le navigateur : exécuter la requête sur la base d'exemple."""
    connection = sqlite3.connect(":memory:")
    connection.executescript(sql_lab.SEED_SQL)
    cursor = connection.execute(sql)
    columns = [d[0] for d in cursor.description] if cursor.description else []
    rows = [list(r) for r in cursor.fetchall()]
    return connection, columns, rows


def test_modules_endpoint_lists_both_modules(client):
    modules = client.get("/api/modules").get_json()
    assert [m["key"] for m in modules] == ["api", "bdd"]
    bdd = modules[1]
    assert sum(len(p["exercises"]) for p in bdd["parts"]) == 13


def test_reference_sql_never_sent_to_browser(client):
    detail = client.get("/api/exercises/sql-lire-trier").get_json()
    assert len(detail["sqlLab"]["tasks"]) == 8
    assert "sql" not in detail["sqlLab"]["tasks"][0]
    quiz = client.get("/api/exercises/bdd-crud-http").get_json()["quiz"]
    assert quiz and "answer" not in quiz[0] and "explanation" not in quiz[0]


def test_quiz_is_graded_on_the_server(client):
    answers = {"q1": "GET", "q2": "POST", "q3": "PATCH", "q4": "DELETE", "q5": "404"}
    result = client.post("/api/exercises/bdd-crud-http/quiz", json={"answers": answers}).get_json()
    assert all(r["passed"] for r in result["results"])
    assert result["validatedItems"] == ["quiz"]
    wrong = client.post(
        "/api/exercises/bdd-crud-http/quiz", json={"answers": {**answers, "q3": "PUT"}}
    ).get_json()
    assert not wrong["results"][2]["passed"]
    assert wrong["results"][2]["detail"].startswith("Pas encore")


def test_correct_query_passes_even_with_other_column_order():
    _, columns, rows = run_on_seed("SELECT annee, titre FROM jeux")
    assert sql_lab.check_query("sql-lire-trier", "s3_t3", columns, rows)["passed"]


@pytest.mark.parametrize(
    ("sql", "expected_detail"),
    [
        ("SELECT note FROM jeux WHERE annee > 2020", "titre"),
        ("SELECT * FROM jeux WHERE annee >= 2020", "ligne"),
        ("SELECT * FROM jeux WHERE annee > 2021", "ligne"),
    ],
)
def test_wrong_query_explains_why(sql, expected_detail):
    _, columns, rows = run_on_seed(sql)
    result = sql_lab.check_query("sql-lire-trier", "s3_t4", columns, rows)
    assert not result["passed"]
    assert expected_detail in result["detail"]


def test_order_is_checked_when_sorting_is_required():
    _, columns, rows = run_on_seed("SELECT * FROM jeux ORDER BY note ASC")
    result = sql_lab.check_query("sql-lire-trier", "s3_t7", columns, rows)
    assert not result["passed"] and "ordre" in result["detail"]


def test_join_task_requires_join_keyword():
    sql = (
        "SELECT jeux.titre, jeux.annee, utilisateurs.pseudo FROM jeux, utilisateurs "
        "WHERE jeux.utilisateur_id = utilisateurs.id"
    )
    _, columns, rows = run_on_seed(sql)
    assert not sql_lab.check_query("sql-jointures", "s11_t1", columns, rows, sql)["passed"]
    sql_join = sql.replace("FROM jeux, utilisateurs WHERE", "FROM jeux JOIN utilisateurs ON")
    _, columns, rows = run_on_seed(sql_join)
    assert sql_lab.check_query("sql-jointures", "s11_t1", columns, rows, sql_join)["passed"]


def test_update_without_where_is_detected():
    connection, _, _ = run_on_seed("SELECT 1")
    connection.execute("UPDATE jeux SET note = 90")
    cursor = connection.execute("SELECT * FROM jeux ORDER BY id")
    columns = [d[0] for d in cursor.description]
    result = sql_lab.check_mutation(
        "sql-modifier-supprimer", "s5_m1", columns, [list(r) for r in cursor]
    )
    assert not result["passed"] and "WHERE" in result["detail"]

    connection, _, _ = run_on_seed("SELECT 1")
    connection.execute("UPDATE jeux SET note = 90 WHERE titre = 'Minecraft'")
    cursor = connection.execute("SELECT * FROM jeux ORDER BY id")
    assert sql_lab.check_mutation(
        "sql-modifier-supprimer", "s5_m1", columns, [list(r) for r in cursor]
    )["passed"]


def test_schema_check_requires_foreign_key():
    users = {"columns": [{"name": "id", "pk": 1}, {"name": "pseudo", "pk": 0}]}
    games_columns = [
        {"name": n, "pk": int(n == "id")}
        for n in (
            "id",
            "titre",
            "annee_sortie",
            "genre",
            "note",
            "statut",
            "jaquette_url",
            "utilisateur_id",
        )
    ]
    no_fk = sql_lab.check_schema(
        {"utilisateurs": users, "jeux": {"columns": games_columns, "foreignKeys": []}}
    )
    assert not no_fk["passed"] and "FOREIGN KEY" in no_fk["detail"]
    ok = sql_lab.check_schema(
        {
            "utilisateurs": users,
            "jeux": {"columns": games_columns, "foreignKeys": [{"table": "utilisateurs"}]},
        }
    )
    assert ok["passed"]


def test_lab_endpoint_records_and_validates_checklist(client):
    _, columns, rows = run_on_seed("SELECT * FROM jeux ORDER BY note DESC LIMIT 5")
    result = client.post(
        "/api/exercises/sql-top5/lab",
        json={"kind": "query", "key": "s10_t1", "columns": columns, "rows": rows},
    ).get_json()
    assert result["validatedItems"] == ["sql"]
    data = client.post(
        "/api/exercises/sql-inserer/lab",
        json={"kind": "data", "stats": {"utilisateurs": 1, "jeux": 3, "orphelins": 1}},
    )
    assert not data.get_json()["results"][0]["passed"]


def test_lab_rejects_oversized_or_malformed_payload(client):
    bad = client.post(
        "/api/exercises/sql-top5/lab",
        json={"kind": "query", "key": "s10_t1", "columns": ["a"], "rows": [[{"x": 1}]]},
    )
    assert bad.status_code == 400
    wrong_kind = client.post("/api/exercises/sql-top5/lab", json={"kind": "schema", "schema": {}})
    assert wrong_kind.status_code == 400


def test_filters_check_flags_wrong_items(app, monkeypatch):
    from app.services import checks

    def fake_get(url):
        items = (
            [{"titre": "Hades", "genre": "Roguelike", "note": 95}]
            if "genre" in url
            else [{"titre": "Tetris", "note": 80}]
        )
        return (
            {"status": 200, "isJson": True, "json": items, "body": "", "durationMs": 1},
            None,
            1.0,
        )

    monkeypatch.setattr(checks, "_get", fake_get)
    results = checks._check_filters("http://127.0.0.1:5000/api/jeux")
    assert [r["passed"] for r in results] == [False, False]


def test_flexible_tasks_accept_a_subset_with_title():
    _, columns, rows = run_on_seed("SELECT titre, note FROM jeux ORDER BY note DESC")
    assert sql_lab.check_query("sql-lire-trier", "s3_t7", columns, rows)["passed"]
    _, columns, rows = run_on_seed("SELECT note FROM jeux ORDER BY note DESC")
    assert "titre" in sql_lab.check_query("sql-lire-trier", "s3_t7", columns, rows)["detail"]
    # « Afficher tous les jeux » reste strict : toutes les colonnes
    _, columns, rows = run_on_seed("SELECT titre FROM jeux")
    assert not sql_lab.check_query("sql-lire-trier", "s3_t1", columns, rows)["passed"]
