// أنواع مشاهد حروف المكان — مشتركة بين محرّك الرسم (components/scene-art) وقاعدة حروف المكان
export type Prep = "on" | "under" | "in" | "next to" | "behind" | "in front of" | "between";
export type TargetId = "cat" | "dog" | "ball" | "book";
export type RefId = "table" | "chair" | "bed" | "sofa" | "box" | "bag" | "plant";
export interface SceneSpec { target: TargetId; prep: Prep; ref: RefId; ref2?: RefId }
