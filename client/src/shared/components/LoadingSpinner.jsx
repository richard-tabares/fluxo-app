export function LoadingSpinner({ size = 'md' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex justify-center items-center p-4">
      <div className={`${sizes[size]} border-[3px] border-slate-200 border-t-violet-600 rounded-full animate-spin`} />
    </div>
  );
}
