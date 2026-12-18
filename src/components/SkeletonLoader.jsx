export default function SkeletonLoader({count=4}){
 return <div role="status" aria-label="Loading" className="skeleton-grid">{Array.from({length:count},(_,i)=><div className="skeleton" key={i}/>)}</div>
}
