"""Tests du système pédagogique : checklist, indices, solution, progression, journal IA."""


def test_list_exercises(client):
    data = client.get("/api/exercises?module=api").get_json()
    assert [e["number"] for e in data] == list(range(1, 10))
    assert {e["module"] for e in client.get("/api/exercises").get_json()} == {"api", "bdd"}
    assert data[0]["progress"]["status"] == "todo"


def test_unknown_exercise_404(client):
    assert client.get("/api/exercises/nope").status_code == 404


def test_hints_are_revealed_progressively(client):
    detail = client.get("/api/exercises/catfacts").get_json()
    assert detail["hints"] == []
    assert detail["solution"] is None
    hints = client.post("/api/exercises/catfacts/hints/reveal").get_json()["hints"]
    assert len(hints) == 1


def test_solution_requires_explicit_confirmation(client):
    assert client.post("/api/exercises/catfacts/solution/reveal", json={}).status_code == 400
    response = client.post("/api/exercises/catfacts/solution/reveal", json={"confirm": True})
    assert "requests.get" in response.get_json()["solution"]


def test_checklist_drives_status_and_xp(client):
    detail = client.get("/api/exercises/readme").get_json()
    for item in detail["checklist"]:
        client.put(f"/api/exercises/readme/checklist/{item['key']}", json={"checked": True})
    progress = client.get("/api/progress").get_json()
    readme = next(e for e in progress["exercises"] if e["slug"] == "readme")
    assert readme["status"] == "done"
    assert progress["level"]["xp"] == 4 * 5 + 50  # 4 cases manuelles + exercice terminé
    assert any(b["key"] == "writer" and b["earned"] for b in progress["badges"])


def test_readme_check_uses_real_content(client):
    result = client.post("/api/exercises/readme/checks", json={}).get_json()
    assert result["results"][0]["passed"] is False
    for key in (
        "presentation",
        "installation",
        "lancement",
        "fonctionnement",
        "endpoints",
        "dependances",
        "difficultes",
        "solutions",
        "ameliorations",
    ):
        client.put(f"/api/exercises/readme/docs/readme:{key}", json={"content": "Texte."})
    result = client.post("/api/exercises/readme/checks", json={}).get_json()
    assert result["results"][0]["passed"] is True
    assert result["validatedItems"] == ["sections"]
    export = client.get("/api/exercises/readme/export?title=Test")
    assert export.data.decode().startswith("# Test")


def test_file_save_and_reset(client):
    client.put("/api/exercises/catfacts/files/app.py", json={"content": "print(1)"})
    files = client.get("/api/exercises/catfacts/files").get_json()
    assert files[0]["content"] == "print(1)" and files[0]["modified"]
    client.delete("/api/exercises/catfacts/files/app.py")
    assert not client.get("/api/exercises/catfacts/files").get_json()[0]["modified"]


def test_invalid_filename_rejected(client):
    response = client.put("/api/exercises/catfacts/files/..%2Fsecret", json={"content": ""})
    assert response.status_code in (400, 404)


def test_ai_log_crud_and_validation(client):
    assert client.post("/api/ai-logs", json={"tool": "IA générative"}).status_code == 400
    created = client.post(
        "/api/ai-logs",
        json={"tool": "IA générative", "request": "Expliquer GET", "date": "2026-11-25"},
    )
    assert created.status_code == 201
    export = client.get("/api/ai-logs/export?format=md").data.decode()
    assert "Expliquer GET" in export
    log_id = created.get_json()["id"]
    assert client.delete(f"/api/ai-logs/{log_id}").status_code == 204


def test_tasks_crud(client):
    created = client.post("/api/tasks", json={"title": "Rendre l'exo 1", "dueDate": "2026-12-01"})
    assert created.status_code == 201
    task_id = created.get_json()["id"]
    assert client.patch(f"/api/tasks/{task_id}", json={"done": True}).get_json()["done"]
    assert client.post("/api/tasks", json={"title": "x", "dueDate": "demain"}).status_code == 400


def test_dashboard_reports_unavailable_data_honestly(client):
    data = client.get("/api/dashboard").get_json()
    assert data["pipeline"]["status"] == "not_connected"
    assert data["capstone"]["status"] == "not_started"
    assert len(data["loop"]) == 8
