import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = "" }) => {
  return (
    <div 
      className={`animate-pulse bg-slate-200 rounded-md ${className}`}
    />
  );
};

export const ServiceCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-xl shadow-slate-200/40 p-0 flex flex-col h-full">
      <Skeleton className="h-56 w-full rounded-none" />
      <div className="p-8 space-y-6">
        <div className="flex justify-between gap-4">
          <div className="space-y-2 flex-grow">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-1/4" />
          </div>
          <Skeleton className="h-12 w-16 rounded-2xl" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <div className="pt-6 border-t border-slate-50 flex justify-between">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-6 w-1/4 rounded-xl" />
        </div>
      </div>
    </div>
  );
};
