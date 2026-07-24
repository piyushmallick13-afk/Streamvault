import React from 'react';
import { Zap, Cloud, Shield, FileAudio, Video, Smartphone } from 'lucide-react';

export default function FeaturesGrid() {
  const features = [
    {
      icon: <Zap />,
      tag: "Powered by Engine-V2",
      title: "Lightning Fast Engine",
      description: "Our distributed conversion servers ensure your files are ready in seconds, not minutes."
    },
    {
      icon: <Cloud />,
      tag: "Seamless Sync",
      title: "Direct Cloud Save",
      description: "Skip the local download. Save directly to Google Drive, Dropbox, or OneDrive."
    },
    {
      icon: <Video />,
      tag: "Hi-Res Support",
      title: "High-Quality Video",
      description: "Support for up to 4K resolution MP4 downloads with original framerates intact."
    },
    {
      icon: <FileAudio />,
      tag: "Pro-Grade Streaming",
      title: "Pristine Audio",
      description: "Extract audio at up to 320kbps MP3 for crystal clear listening experiences."
    },
    {
      icon: <Shield />,
      tag: "Enterprise Secure",
      title: "Secure & Private",
      description: "Files are processed in memory and deleted immediately after conversion."
    },
    {
      icon: <Smartphone />,
      tag: "Cross-Platform",
      title: "Any Device",
      description: "Works flawlessly on desktop, tablet, and mobile browsers without any apps."
    }
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center pb-24 w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-5xl px-6 pt-8">
        {features.map((f, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-2">
              {React.cloneElement(f.icon, { className: "w-4 h-4 text-indigo-600" })}
              <div className="text-indigo-600 font-bold uppercase text-[10px] tracking-wider">{f.tag}</div>
            </div>
            <h3 className="font-bold text-slate-900">{f.title}</h3>
            <p className="text-sm text-slate-500 leading-relaxed">{f.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
