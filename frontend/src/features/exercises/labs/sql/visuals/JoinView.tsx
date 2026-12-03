import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { EASE_INK } from "../../../../../components/ui";
import { cn } from "../../../../../lib/utils";
import { VisualFrame, rows, useSeedDb } from "./shared";

const ROW = 30;
const HEAD = 30;
const ORPHAN_ID = 99;

type User = { id: number; pseudo: string };
type Game = { id: number; titre: string; utilisateur_id: number | null };

/**
 * Jointure dessinée : chaque trait relie jeux.utilisateur_id à utilisateurs.id.
 * Les traits viennent des données réelles, et le résultat affiché est celui du vrai JOIN exécuté par SQLite.
 */
export function JoinView() {
  const { db, error } = useSeedDb();
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [orphan, setOrphan] = useState(false);

  const data = useMemo(() => {
    if (!db) return null;
    db.run(`DELETE FROM jeux WHERE id = ${ORPHAN_ID}`);
    if (orphan) {
      db.run(
        `INSERT INTO jeux (id, titre, annee, genre, plateforme, statut, note, utilisateur_id)
         VALUES (${ORPHAN_ID}, 'Jeu sans propriétaire', 2024, 'Puzzle', 'PC', 'À faire', 70, NULL)`,
      );
    }
    const users = rows(db, "SELECT id, pseudo FROM utilisateurs ORDER BY id") as User[];
    const games = rows(db, "SELECT id, titre, utilisateur_id FROM jeux ORDER BY id") as Game[];
    return { users, games };
  }, [db, orphan]);

  const focus = hovered ?? selected;
  const joinSql =
    "SELECT jeux.titre, utilisateurs.pseudo\nFROM jeux\nJOIN utilisateurs ON jeux.utilisateur_id = utilisateurs.id" +
    (selected !== null ? `\nWHERE utilisateurs.id = ${selected}` : "") +
    ";";

  const result = useMemo(() => {
    if (!db || !data) return [];
    return rows(
      db,
      "SELECT jeux.titre, utilisateurs.pseudo FROM jeux JOIN utilisateurs ON jeux.utilisateur_id = utilisateurs.id" +
        (selected !== null ? " WHERE utilisateurs.id = ?" : "") +
        " ORDER BY jeux.id",
      selected !== null ? [selected] : [],
    );
  }, [db, data, selected]);

  const height = HEAD + (data?.games.length ?? 0) * ROW;
  const userY = (index: number) => HEAD + index * ROW + ROW / 2;
  const gameY = (index: number) => HEAD + index * ROW + ROW / 2;
  const selectedName = data?.users.find((u) => u.id === selected)?.pseudo;

  return (
    <VisualFrame
      title="Voir une jointure"
      lead={
        <>
          Chaque jeu garde l'id de son propriétaire dans <code className="font-mono text-[13px]">utilisateur_id</code>.
          <code className="font-mono text-[13px]"> JOIN … ON</code> suit ces traits pour assembler les deux tables.
          Choisissez un joueur pour suivre ses traits.
        </>
      }
      error={error}
      loading={!data && !error}
    >
      {data && (
        <>
          <div className="flex items-start" style={{ minHeight: height }}>
            <div className="w-[92px] shrink-0 sm:w-[150px]">
              <p className="flex h-[30px] items-center font-mono text-[10.5px] uppercase tracking-[0.1em] text-faint">
                utilisateurs
              </p>
              <ul>
                {data.users.map((user) => {
                  const active = focus === user.id;
                  return (
                    <li key={user.id}>
                      <button
                        type="button"
                        aria-pressed={selected === user.id}
                        onClick={() => setSelected((current) => (current === user.id ? null : user.id))}
                        onMouseEnter={() => setHovered(user.id)}
                        onMouseLeave={() => setHovered(null)}
                        onFocus={() => setHovered(user.id)}
                        onBlur={() => setHovered(null)}
                        style={{ height: ROW }}
                        className={cn(
                          "flex w-full items-center gap-2 border-b border-line-soft text-left text-[13.5px] transition-colors",
                          active ? "text-signal" : "text-fg hover:text-signal",
                        )}
                      >
                        <span className={cn("num font-mono text-[12px]", active ? "text-signal" : "text-faint")}>
                          id {user.id}
                        </span>
                        <span className="truncate font-medium">{user.pseudo}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <svg
              className="w-10 shrink-0 overflow-visible sm:w-24"
              height={height}
              viewBox={`0 0 100 ${height}`}
              preserveAspectRatio="none"
              aria-hidden
            >
              {data.games.map((game, gameIndex) => {
                const userIndex = data.users.findIndex((u) => u.id === game.utilisateur_id);
                if (userIndex < 0) return null;
                const y1 = userY(userIndex);
                const y2 = gameY(gameIndex);
                const active = focus === game.utilisateur_id;
                return (
                  <motion.path
                    key={`${game.id}-${active}`}
                    d={`M0,${y1} C55,${y1} 45,${y2} 100,${y2}`}
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                    stroke={active ? "var(--color-signal)" : "var(--color-line)"}
                    strokeWidth={active ? 1.6 : 1}
                    initial={{ pathLength: active ? 0 : 1 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.55, ease: EASE_INK, delay: active ? gameIndex * 0.025 : 0 }}
                  />
                );
              })}
            </svg>

            <div className="min-w-0 flex-1">
              <p className="flex h-[30px] items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-faint">
                <span className="min-w-0 flex-1">jeux</span>
                <span>utilisateur_id</span>
              </p>
              <ul>
                {data.games.map((game) => {
                  const linked = focus !== null && game.utilisateur_id === focus;
                  const dimmed = focus !== null && !linked;
                  return (
                    <li
                      key={game.id}
                      style={{ height: ROW }}
                      className={cn(
                        "flex items-center gap-3 border-b border-line-soft text-[13px] transition-opacity duration-300",
                        dimmed && "opacity-35",
                      )}
                    >
                      <span className={cn("min-w-0 flex-1 truncate", linked && "text-signal")}>{game.titre}</span>
                      <span
                        className={cn(
                          "num w-10 shrink-0 text-right font-mono text-[12px]",
                          game.utilisateur_id === null ? "text-danger" : linked ? "text-signal" : "text-muted",
                        )}
                      >
                        {game.utilisateur_id ?? "NULL"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <label className="mt-4 flex items-center gap-2 text-[13.5px] text-muted">
            <input
              type="checkbox"
              checked={orphan}
              onChange={(event) => setOrphan(event.target.checked)}
              className="size-4 accent-[var(--color-signal)]"
            />
            Ajouter un jeu sans propriétaire (<code className="font-mono text-[12px]">utilisateur_id</code> vide)
          </label>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <p className="label-xs">Requête exécutée</p>
              <pre className="mt-2 whitespace-pre-wrap font-mono text-[12.5px] leading-relaxed text-fg">{joinSql}</pre>
              <p aria-live="polite" className="mt-3 text-[14px] leading-relaxed text-muted">
                {selected !== null
                  ? `${result.length} jeu${result.length > 1 ? "x" : ""} pour ${selectedName} : ce sont les lignes de jeux dont utilisateur_id vaut ${selected}.`
                  : `${result.length} lignes sur ${data.games.length} jeux : chaque jeu est collé à la ligne de son propriétaire.`}
                {orphan &&
                  " Le jeu sans propriétaire n'a aucun trait : JOIN ne trouve pas de partenaire et l'écarte du résultat (LEFT JOIN le garderait, avec un pseudo vide)."}
              </p>
            </div>
            <div>
              <p className="label-xs">Résultat · {result.length} lignes</p>
              <ul className="mt-2 max-h-[260px] overflow-y-auto border-t border-fg/70 text-[13px]">
                {result.map((line, i) => (
                  <li key={i} className="flex gap-3 border-b border-line-soft py-1.5">
                    <span className="min-w-0 flex-1 truncate">{line.titre}</span>
                    <span className="shrink-0 font-mono text-[12px] text-signal">{line.pseudo}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </VisualFrame>
  );
}
