// import type { FC } from "react";

// const VideoPlayerUI: FC = () => {
//   return (
//     <div className="flex w-full justify-center">
//       <div className="relative h-[540px] w-[960px] overflow-clip rounded-[10px] bg-black shadow-[0px_4px_6px_rgba(0,0,0,0.09)]">
//         <video className="h-full w-full object-cover" muted playsInline />

//         {/* Controls overlay */}
//         <div className="absolute inset-x-0 bottom-0">
//           <div className="h-28 bg-gradient-to-t from-black/70 via-black/40 to-transparent" />

//           <div className="absolute inset-x-0 bottom-0 px-4 pb-3">
//             <div className="flex items-center gap-4">
//               {/* Play */}
//               <button
//                 type="button"
//                 aria-label="Play or pause video"
//                 className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-black shadow-sm"
//               >
//                 <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-current">
//                   <path d="M8 5v14l11-7z" />
//                 </svg>
//               </button>

//               {/* Timeline + time */}
//               <div className="flex min-w-0 flex-1 flex-col gap-2">
//                 <div className="relative">
//                   {/* Tooltip (static markup for now) */}
//                   <div className="absolute left-2/3 top-0 -translate-x-1/2 -translate-y-full pb-2">
//                     <div className="relative rounded-md bg-black/80 px-3 py-2 text-xs text-white shadow-md">
//                       <div className="font-medium leading-tight">Corporate culture</div>
//                       <div className="text-white/80 leading-tight">01:45</div>
//                       <div className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 bg-black/80" />
//                     </div>
//                   </div>

//                   {/* Track */}
//                   <div className="relative h-[2px] w-full rounded-full bg-white/30">
//                     {/* Chapters (subtle overlays) */}
//                     <div className="absolute inset-0">
//                       <div className="absolute inset-y-0 left-[0%] w-[22%] bg-white/15" />
//                       <div className="absolute inset-y-0 left-[28%] w-[26%] bg-white/15" />
//                       <div className="absolute inset-y-0 left-[62%] w-[18%] bg-white/15" />
//                     </div>

//                     {/* Progress */}
//                     <div className="absolute inset-y-0 left-0 w-[72%] rounded-full bg-sky-500" />

//                     {/* Scrubber knob (optional; helps match “human” UI) */}
//                     <div className="absolute left-[72%] top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow" />
//                   </div>
//                 </div>

//                 <div className="text-[11px] font-medium text-white/90">
//                   0:00 <span className="text-white/60">/</span> 2:05
//                 </div>
//               </div>

//               {/* Settings */}
//               <button
//                 type="button"
//                 aria-label="Open video settings"
//                 className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/35"
//               >
//                 <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 stroke-current">
//                   <path
//                     d="M12 15.2A3.2 3.2 0 1 0 12 8.8a3.2 3.2 0 0 0 0 6.4Z"
//                     fill="none"
//                     strokeWidth="1.6"
//                   />
//                   <path
//                     d="M19.4 15a1 1 0 0 0 .2 1.1l.1.1a1 1 0 0 1-1.4 1.4l-.1-.1a1 1 0 0 0-1.1-.2 1 1 0 0 0-.6.9V19a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1 1 1 0 0 0-.6-.9 1 1 0 0 0-1.1.2l-.1.1a1 1 0 0 1-1.4-1.4l.1-.1a1 1 0 0 0 .2-1.1 1 1 0 0 0-.9-.6H5a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1 1 1 0 0 0 .9-.6 1 1 0 0 0-.2-1.1l-.1-.1A1 1 0 1 1 7 7.3l.1.1a1 1 0 0 0 1.1.2H9a1 1 0 0 0 .6-.9V5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1 1 1 0 0 0 .6.9 1 1 0 0 0 1.1-.2l.1-.1a1 1 0 0 1 1.4 1.4l-.1.1a1 1 0 0 0-.2 1.1v.2a1 1 0 0 0 .9.6H19a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-.1a1 1 0 0 0-.9.6Z"
//                     fill="none"
//                     strokeWidth="1.4"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                   />
//                 </svg>
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default VideoPlayerUI;
