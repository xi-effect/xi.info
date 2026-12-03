'use client';

import type { InstallStep } from './content';
import { SupportAction } from './SupportAction';

type InstallGuideProps = {
  id: string;
  title: string;
  intro: string;
  steps: readonly InstallStep[];
  note?: string;
  support?: boolean;
};

export const InstallGuide = ({ id, title, intro, steps, note, support }: InstallGuideProps) => (
  <section id={id} className="scroll-mt-28 px-4 py-12 md:px-6 lg:py-16">
    <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-8">
      <div className="flex max-w-3xl flex-col gap-4">
        <h2 className="font-nevermind text-3xl font-medium leading-9 tracking-tight sm:text-5xl sm:leading-[1.08]">
          {title}
        </h2>
        <p className="font-manrope text-lg leading-7 text-gray-70">{intro}</p>
      </div>
      <ol className="grid gap-4 md:grid-cols-2">
        {steps.map((step, index) => (
          <li key={step.title} className="flex gap-4 rounded-3xl bg-gray-5 px-6 py-5">
            <span className="font-nevermind text-2xl font-medium text-brand-80">{index + 1}</span>
            <div className="flex flex-col gap-2">
              <h3 className="font-nevermind text-xl font-medium">{step.title}</h3>
              <p className="font-manrope text-base leading-6 text-gray-60">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      {note ? (
        <p className="font-manrope max-w-3xl text-base leading-6 text-gray-60">
          {note}
          {support ? (
            <span className="mt-3 block">
              <SupportAction>Написать в поддержку</SupportAction>
            </span>
          ) : null}
        </p>
      ) : null}
    </div>
  </section>
);
