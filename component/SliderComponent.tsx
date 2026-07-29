"use client";

import useSliderHook from "@/hooks/useSliderHook";
import Image from "next/image";
import Container from "./ui/container";

export default function SliderComponent() {
  const { reelRef, infiniteItems, onPointerDown, onPointerMove, onPointerUp } =
    useSliderHook();
  return (
    <Container>
      <div className="mb-10 text-center">
        <span>← Drag to explore →</span>
      </div>

      <div
        ref={reelRef}
        className="flex gap-6 cursor-grab active:cursor-grabbing will-change-transform"
        style={{
          transform: "translate3d(0, 0, 0)",
          touchAction: "pan-y pinch-zoom",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {infiniteItems.map((item, index) => (
          <div
            key={`${item.title}-${index}`}
            className="w-[300px] md:w-[400px] flex-shrink-0 select-none"
          >
            <div className="relative rounded-2xl overflow-hidden aspect-[4/5] bg-brand-navy/10">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 300px, 400px"
                quality={70}
                className="object-cover pointer-events-none"
                draggable={false}
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none">
                <div className="absolute bottom-0 p-5 text-white">
                  <h3 className="font-bold text-lg md:text-xl">{item.title}</h3>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
