import { useEffect, useMemo, useState } from "react";
import { Link, useFetcher, useSearchParams } from "react-router";
import type { Route } from "./+types/admin.productos";
import { requireAdmin } from "~/lib/session.server";
import { listAdminProducts } from "~/lib/admin-catalog.server";
import { formatPrice } from "~/lib/formatPrice";
import { cn } from "~/lib/cn";

export function meta(_: Route.MetaArgs) {
  return [{ title: "Productos · Admin · KINARA" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const products = await listAdminProducts();
  return { products };
}

export default function AdminProductos({ loaderData }: Route.ComponentProps) {
  const { products } = loaderData;
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState("Todos");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const deleteFetcher = useFetcher();
  const [searchParams, setSearchParams] = useSearchParams();
  const [highlightId, setHighlightId] = useState<string | null>(null);

  // Al volver de editar/crear un producto, la lista hace scroll hasta esa fila y la
  // resalta un momento. El scroll se hace a mano (no basta con el #hash de la URL:
  // <ScrollRestoration> de React Router arranca con restoreScrollPosition en false
  // en toda carga con datos de SSR —como esta, siempre— así que ni siquiera llega a
  // mirar el hash; confirmado leyendo su código fuente en node_modules).
  //
  // El setSearchParams de abajo (para limpiar ?editado=) dispara una SEGUNDA
  // navegación interna — y ahí restoreScrollPosition ya no es false sino null,
  // así que <ScrollRestoration> sí ejecuta su window.scrollTo(0,0) por default,
  // deshaciendo el scroll manual de arriba (efecto visible: "salta al lugar
  // correcto un instante y luego regresa arriba"). preventScrollReset evita
  // justo esa segunda pisada.
  useEffect(() => {
    const editedId = searchParams.get("editado");
    if (!editedId) return;
    document.getElementById(`producto-${editedId}`)?.scrollIntoView({ block: "center" });
    setHighlightId(editedId);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete("editado");
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
    const timeout = setTimeout(() => setHighlightId(null), 2000);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const kinds = [
    "Todos",
    ...[...new Set(products.map((p) => p.kind).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "es"),
    ),
  ];

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(q) || p.baseSku.toLowerCase().includes(q);
      const matchKind = kind === "Todos" || p.kind === kind;
      return matchSearch && matchKind;
    });
  }, [products, search, kind]);

  const inputClass =
    "rounded-lg border border-line bg-bone px-4 py-2.5 text-sm text-espresso placeholder:text-muted focus:border-clay focus:outline-none";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Buscar producto o SKU…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(inputClass, "sm:max-w-xs")}
          />
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            aria-label="Filtrar por tipo"
            className={inputClass}
          >
            {kinds.map((k) => (
              <option key={k} value={k}>
                {k === "Todos" ? "Todos los tipos" : k}
              </option>
            ))}
          </select>
        </div>
        <Link to="nuevo" className="btn btn-clay whitespace-nowrap px-5 py-2.5 text-[13px]">
          + Nuevo producto
        </Link>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl bg-bone p-8 text-center text-sm text-muted">
          No hay productos que coincidan con los filtros.
        </p>
      ) : (
        <div className="overflow-hidden rounded-xl bg-bone">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-line">
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">
                    Producto
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">
                    SKU
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">
                    Precio
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">
                    Tipo
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wide text-muted">
                    Stock
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wide text-muted">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    id={`producto-${p.id}`}
                    className={cn(
                      "border-b border-line transition-colors duration-1000 last:border-0 hover:bg-sand/60",
                      p.id === highlightId && "bg-clay/10",
                    )}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                          <img src={p.thumbnailUrl} alt={p.name} className="h-full w-full object-cover" />
                        </div>
                        <div>
                          <p className="flex items-center gap-2 text-sm font-medium text-espresso">
                            {p.name}
                            {p.isDraft && (
                              <span className="rounded-full bg-clay/10 px-2 py-0.5 text-[11px] font-semibold text-clay">
                                Borrador
                              </span>
                            )}
                          </p>
                          {/* Nombre original (slug/URL) — a veces conserva el nombre
                              anterior si el producto se renombró después, ver tarea 042. */}
                          <p className="font-mono text-[12px] text-muted">{p.slug}</p>
                          {p.colors.length > 0 && (
                            <div className="mt-1 flex gap-1">
                              {p.colors.slice(0, 5).map((c) => (
                                <span
                                  key={c.name}
                                  title={c.name}
                                  className="h-2.5 w-2.5 rounded-full border border-line"
                                  style={{ background: c.hex ?? "#CCCCCC" }}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-mono text-[13px] text-muted">
                      {p.baseSku || <span className="text-muted/60">—</span>}
                    </td>
                    <td className="px-5 py-3 text-sm text-espresso">
                      {p.price === null ? (
                        <span className="text-muted">Sin precio</span>
                      ) : (
                        formatPrice(p.price)
                      )}
                    </td>
                    <td className="px-5 py-3 text-sm text-muted">{p.kind || "—"}</td>
                    <td className="px-5 py-3 text-sm">
                      <span className={p.totalStock === 0 ? "text-clay" : "text-espresso"}>
                        {p.totalStock}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link to={p.id} className="text-sm text-espresso hover:text-clay">
                          Editar
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteId(p.id)}
                          className="text-sm text-muted hover:text-clay"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-espresso/50" onClick={() => setDeleteId(null)} />
          <div className="relative w-full max-w-sm rounded-xl bg-bone p-6">
            <h3 className="font-display text-lg text-espresso">Eliminar producto</h3>
            <p className="mt-2 text-sm text-muted">
              Esta acción no se puede deshacer. Se eliminarán sus variantes y fotos.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="btn btn-outline flex-1 px-4 py-2.5 text-sm"
              >
                Cancelar
              </button>
              <deleteFetcher.Form
                method="post"
                action={`${deleteId}/eliminar`}
                className="flex-1"
                onSubmit={() => setDeleteId(null)}
              >
                <button type="submit" className="btn btn-clay w-full px-4 py-2.5 text-sm">
                  Eliminar
                </button>
              </deleteFetcher.Form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
