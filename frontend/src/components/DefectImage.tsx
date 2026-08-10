import { useState } from "react";

import { cn } from "@/lib/utils";

export interface BoundingBoxDefect {
  defectId: number;
  description?: string;
  bboxXCenter?: number;
  bboxYCenter?: number;
  bboxWidth?: number;
  bboxHeight?: number;
}

interface DefectImageProps {
  src: string;
  alt: string;
  defects?: BoundingBoxDefect[];
  className?: string;
  imageClassName?: string;
  onError?: () => void;
}

function toPercent(value: number) {
  return `${Math.min(1, Math.max(0, value)) * 100}%`;
}

function hasValidBox(defect: BoundingBoxDefect) {
  return (
    Number.isFinite(defect.bboxXCenter) &&
    Number.isFinite(defect.bboxYCenter) &&
    Number.isFinite(defect.bboxWidth) &&
    Number.isFinite(defect.bboxHeight) &&
    (defect.bboxWidth ?? 0) > 0 &&
    (defect.bboxHeight ?? 0) > 0
  );
}

// 백엔드의 YOLO 정규화 좌표를 원본 이미지 위의 CSS 좌표로 변환한다.
export function DefectImage({
  src,
  alt,
  defects = [],
  className,
  imageClassName,
  onError,
}: DefectImageProps) {
  const [loaded, setLoaded] = useState(false);
  const boxes = defects.filter(hasValidBox);

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <img
        src={src}
        alt={alt}
        className={cn("size-full object-contain", imageClassName)}
        onLoad={() => setLoaded(true)}
        onError={onError}
      />
      {loaded &&
        boxes.map((defect, index) => {
          const width = defect.bboxWidth ?? 0;
          const height = defect.bboxHeight ?? 0;
          const left = (defect.bboxXCenter ?? 0) - width / 2;
          const top = (defect.bboxYCenter ?? 0) - height / 2;

          return (
            <span
              key={defect.defectId}
              aria-label={defect.description ?? `탐지된 하자 ${index + 1}`}
              className="pointer-events-none absolute border-2 border-red-500 bg-red-500/10 shadow-[0_0_0_1px_rgba(255,255,255,0.8)]"
              style={{
                left: toPercent(left),
                top: toPercent(top),
                width: toPercent(width),
                height: toPercent(height),
              }}
            >
              <span className="absolute top-0 left-0 max-w-48 truncate rounded-br bg-red-600 px-1.5 py-0.5 text-[11px] font-semibold text-white shadow-sm">
                {defect.description || `하자 ${index + 1}`}
              </span>
            </span>
          );
        })}
    </div>
  );
}
