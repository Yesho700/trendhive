export default function ProductCardSkeleton() {
    return (
        <div className="card flex flex-col">
            <div className="aspect-square shimmer-bg" />
            <div className="p-4 space-y-3">
                <div className="h-3 w-1/3 shimmer-bg rounded-full" />
                <div className="h-4 w-full shimmer-bg rounded-full" />
                <div className="h-4 w-2/3 shimmer-bg rounded-full" />
                <div className="h-3 w-1/2 shimmer-bg rounded-full" />
                <div className="h-6 w-1/3 shimmer-bg rounded-full mt-1" />
                <div className="h-10 w-full shimmer-bg rounded-xl mt-2" />
            </div>
        </div>
    );
}
