import ProductTile from './ProductTile.jsx'

export default function ProductGrid({ products }) {
  return (
    <div className="framer-1mamua0">
      {products.length === 0 && <p className="fj-empty">No chairs match your search.</p>}
      {products.map((p) => <ProductTile key={p.slug} p={p} />)}
      {/* the original keeps an (empty) "load more" row under the grid */}
      <div className="framer-1qhk38m-container" />
    </div>
  )
}
