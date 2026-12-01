"use client";

import { useRef } from "react";
import Image from "next/image";
import { tools } from "@/data/tools";
import SectionHeading from "./SectionHeading";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export default function Toolkit() {
  const ref = useRef(null);
  useScrollReveal(ref);

  return (
    <section id="toolkit" className="section" aria-labelledby="toolkit-title" ref={ref}>
      <div className="container">
        <div data-reveal>
          <SectionHeading
            id="toolkit-title"
            title="The tools we design with"
            intro="Every project starts in one of these."
          />
        </div>
        <ul className="tool-grid">
          {tools.map((tool, i) => (
            <li
              key={tool.id}
              className="tool"
              data-reveal
              style={{ "--reveal-delay": `${i * 80}ms` }}
            >
              <Image src={tool.icon} alt="" width={96} height={96} />
              <h3>{tool.name}</h3>
              <p>{tool.use}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
