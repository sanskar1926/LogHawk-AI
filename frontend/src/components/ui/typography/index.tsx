import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../../lib/utils";

type TextProps = HTMLAttributes<HTMLHeadingElement | HTMLParagraphElement | HTMLSpanElement>;

export const Display = forwardRef<HTMLHeadingElement, TextProps>(({ className, ...props }, ref) => (
  <h1 ref={ref} className={cn("text-5xl sm:text-6xl font-extrabold tracking-tight text-text", className)} {...props} />
));
Display.displayName = "Display";

export const H1 = forwardRef<HTMLHeadingElement, TextProps>(({ className, ...props }, ref) => (
  <h1 ref={ref} className={cn("text-4xl font-bold tracking-tight text-text", className)} {...props} />
));
H1.displayName = "H1";

export const H2 = forwardRef<HTMLHeadingElement, TextProps>(({ className, ...props }, ref) => (
  <h2 ref={ref} className={cn("text-3xl font-semibold tracking-tight text-text", className)} {...props} />
));
H2.displayName = "H2";

export const H3 = forwardRef<HTMLHeadingElement, TextProps>(({ className, ...props }, ref) => (
  <h3 ref={ref} className={cn("text-2xl font-semibold tracking-tight text-text", className)} {...props} />
));
H3.displayName = "H3";

export const H4 = forwardRef<HTMLHeadingElement, TextProps>(({ className, ...props }, ref) => (
  <h4 ref={ref} className={cn("text-xl font-semibold tracking-tight text-text", className)} {...props} />
));
H4.displayName = "H4";

export const BodyLarge = forwardRef<HTMLParagraphElement, TextProps>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-lg text-text", className)} {...props} />
));
BodyLarge.displayName = "BodyLarge";

export const Body = forwardRef<HTMLParagraphElement, TextProps>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-base text-text", className)} {...props} />
));
Body.displayName = "Body";

export const SmallText = forwardRef<HTMLParagraphElement, TextProps>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-sm font-medium leading-none text-text", className)} {...props} />
));
SmallText.displayName = "SmallText";

export const Caption = forwardRef<HTMLSpanElement, TextProps>(({ className, ...props }, ref) => (
  <span ref={ref} className={cn("text-xs text-secondary-text", className)} {...props} />
));
Caption.displayName = "Caption";

export const MutedText = forwardRef<HTMLParagraphElement, TextProps>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-sm text-secondary-text", className)} {...props} />
));
MutedText.displayName = "MutedText";
