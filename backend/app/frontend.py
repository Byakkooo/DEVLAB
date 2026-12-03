"""Service du frontend compilé (frontend/dist) par Flask : une seule adresse, un seul processus.

- Les fichiers de `assets/` ont un nom contenant une empreinte (ex. index-a1b2c3.js) : ils ne changent
  jamais, on peut donc les mettre en cache un an côté navigateur.
- Les fichiers texte (JS, CSS, SVG) sont compressés en gzip si le navigateur l'accepte : le serveur de
  développement de Flask ne le fait pas, et c'était la première cause de lenteur mesurée par Lighthouse.
- index.html n'est jamais mis en cache : il référence les nouveaux fichiers après chaque compilation.
"""

import gzip
import mimetypes
from functools import lru_cache
from pathlib import Path

from flask import Flask, Response, abort, request, send_from_directory
from werkzeug.security import safe_join

COMPRESSIBLE = {
    "application/javascript",
    "text/javascript",
    "text/css",
    "image/svg+xml",
    "application/json",
    "application/wasm",
}
# SQLite du laboratoire SQL (module 4) : sans ce type exact, le navigateur refuse de charger le .wasm.
# Certaines images Python ne le connaissent pas, on le déclare donc explicitement.
mimetypes.add_type("application/wasm", ".wasm")
ONE_YEAR = 31_536_000


@lru_cache(maxsize=128)
def _gzipped(path: str, mtime: float) -> bytes:
    # mtime fait partie de la clé : un fichier recompilé est recompressé.
    return gzip.compress(Path(path).read_bytes(), compresslevel=6)


def register_frontend(app: Flask, dist: Path) -> None:
    if not (dist / "index.html").is_file():
        return

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def frontend(path: str):
        if path.startswith("api/"):
            abort(404, description="Route API inconnue.")

        # safe_join refuse les chemins qui sortent du dossier (../) : pas de lecture arbitraire de fichiers.
        full = safe_join(str(dist), path) if path else None
        if not full or not Path(full).is_file():
            # Routes React (/exercises/catfacts…) : c'est le routeur du navigateur qui décide.
            response = send_from_directory(dist, "index.html", max_age=0)
            response.headers["Cache-Control"] = "no-cache"
            return response

        immutable = path.startswith("assets/")
        mimetype = mimetypes.guess_type(full)[0] or "application/octet-stream"
        if mimetype in COMPRESSIBLE and "gzip" in request.accept_encodings:
            response = Response(_gzipped(full, Path(full).stat().st_mtime), mimetype=mimetype)
            response.headers["Content-Encoding"] = "gzip"
            response.headers["Vary"] = "Accept-Encoding"
        else:
            response = send_from_directory(dist, path)
        response.headers["Cache-Control"] = (
            f"public, max-age={ONE_YEAR}, immutable" if immutable else "no-cache"
        )
        return response
