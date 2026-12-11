'use client';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from 'pkg.accordion';

import type { DesktopFaqItem } from './content';
import { SupportAction } from './SupportAction';

type DesktopFaqProps = {
  id?: string;
  title: string;
  intro?: string;
  items: readonly DesktopFaqItem[];
  defaultValue?: string;
};

export const DesktopFaq = ({ id, title, intro, items, defaultValue }: DesktopFaqProps) => (
  <section id={id} className="scroll-mt-28 font-nevermind w-full px-4 py-16 md:px-6 lg:py-24">
    <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-10 lg:grid lg:grid-cols-[1fr_2fr] lg:gap-x-[100px]">
      <div className="flex flex-col gap-4 lg:self-start">
        <h2 className="text-3xl font-medium leading-9 tracking-tight sm:text-4xl sm:leading-10">
          {title}
        </h2>
        {intro ? (
          <p className="font-manrope max-w-md text-base leading-6 text-gray-60">{intro}</p>
        ) : null}
      </div>
      <Accordion type="single" collapsible className="w-full min-w-0" defaultValue={defaultValue}>
        {items.map((item, index) => (
          <AccordionItem key={item.id} value={`item-${index + 1}`}>
            <AccordionTrigger className="py-8 text-left font-manrope text-xl font-semibold text-gray-100 hover:text-brand-80 hover:no-underline sm:text-2xl">
              {item.title}
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-4 pb-8 font-manrope text-base leading-6 text-gray-60">
              {item.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {item.links?.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="w-fit text-brand-80 underline decoration-brand-80/40 underline-offset-4 hover:decoration-brand-80"
                  {...(link.href.startsWith('http')
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  {link.label}
                </a>
              ))}
              {item.support ? <SupportAction>Написать в поддержку</SupportAction> : null}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);
