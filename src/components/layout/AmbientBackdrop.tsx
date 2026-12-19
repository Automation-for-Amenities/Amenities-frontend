export function AmbientBackdrop() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,#192747,transparent_55%),linear-gradient(135deg,#050914,#101A30,#070B17)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:45px_45px]" />
      <span className="absolute w-[350px] h-[350px] rounded-full blur-[100px] opacity-20 bg-[#C79B42] top-[5%] -left-[10%] animate-float" />
      <span className="absolute w-[350px] h-[350px] rounded-full blur-[100px] opacity-20 bg-[#174B80] -right-[10%] top-[35%] animate-float [animation-delay:2s]" />
      <span className="absolute w-[350px] h-[350px] rounded-full blur-[100px] opacity-20 bg-[#A67B35] -bottom-[20%] left-[35%] animate-float [animation-delay:4s]" />
    </div>
  );
}
