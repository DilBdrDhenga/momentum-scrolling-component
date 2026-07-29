"use client";

import SliderComponent from "@/component/SliderComponent";
import { useRef } from "react";

export default function Home() {
  const sliderRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sliderRef}
      className="py-20 overflow-hidden"
      style={{ contain: "layout paint style" }}
    >
      <SliderComponent />
    </section>
  );
}
