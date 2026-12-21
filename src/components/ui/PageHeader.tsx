import React from 'react';

interface PageHeaderProps {
  title: string;
  description: string;
  actions?: React.ReactNode;
  meta?: string;
}

export function PageHeader({ title, description, actions, meta }: PageHeaderProps) {
  return (
    <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 px-5 py-4 mb-5 be-stripe-pattern flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="min-w-0">
        {meta && <p className="text-[12px] font-semibold text-[#55585E] mb-0.5">{meta}</p>}
        <h2 className="font-display text-[28px] sm:text-[32px] font-extrabold leading-none text-black tracking-tight">
          {title}
        </h2>
        <p className="text-[14px] text-[#55585E] mt-1.5 max-w-3xl">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}
