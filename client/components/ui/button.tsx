import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 tracking-tight relative overflow-hidden group",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-primary to-primary-light text-primary-foreground hover:from-primary-dark hover:to-primary shadow-business hover:shadow-business-lg hover:scale-[1.02] active:scale-[0.98]",
        destructive:
          "bg-gradient-to-r from-destructive to-red-600 text-destructive-foreground hover:from-red-600 hover:to-red-700 shadow-business hover:shadow-business-lg hover:scale-[1.02] active:scale-[0.98]",
        success:
          "bg-gradient-to-r from-success to-green-600 text-success-foreground hover:from-green-600 hover:to-green-700 shadow-business hover:shadow-business-lg hover:scale-[1.02] active:scale-[0.98]",
        warning:
          "bg-gradient-to-r from-warning to-orange-600 text-warning-foreground hover:from-orange-600 hover:to-orange-700 shadow-business hover:shadow-business-lg hover:scale-[1.02] active:scale-[0.98]",
        outline:
          "border-2 border-gray-200 dark:border-gray-700 bg-background/50 backdrop-blur-sm hover:bg-accent hover:text-accent-foreground hover:border-primary/50 shadow-business hover:shadow-business-md hover:scale-[1.02] active:scale-[0.98]",
        secondary:
          "bg-gradient-to-r from-secondary to-secondary-hover text-secondary-foreground hover:from-secondary-hover hover:to-muted shadow-business hover:shadow-business-md hover:scale-[1.02] active:scale-[0.98]",
        ghost:
          "hover:bg-accent/50 hover:text-accent-foreground backdrop-blur-sm hover:scale-[1.02] active:scale-[0.98] transition-all duration-200",
        link: "text-primary underline-offset-4 hover:underline hover:text-primary-dark",
      },
      size: {
        default: "h-11 px-6 py-2.5",
        sm: "h-9 rounded-lg px-4 text-xs",
        lg: "h-12 rounded-xl px-8 text-base",
        xl: "h-14 rounded-xl px-10 text-lg",
        icon: "h-11 w-11",
        "icon-sm": "h-9 w-9 rounded-lg",
        "icon-lg": "h-12 w-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      children,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      ...rest
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";

    const containerRef = React.useRef<HTMLSpanElement | null>(null);
    const contentRef = React.useRef<HTMLSpanElement | null>(null);
    const [isOverflowing, setIsOverflowing] = React.useState(false);
    const [active, setActive] = React.useState(false);
    const [vars, setVars] = React.useState<React.CSSProperties>({});

    const measure = React.useCallback(() => {
      const c = containerRef.current;
      const t = contentRef.current;
      if (!c || !t) {
        setIsOverflowing(false);
        return;
      }
      const extra = 8; // small padding for nicer edge pause
      const overflow = Math.max(0, t.scrollWidth - c.clientWidth);
      const distance = overflow + extra;
      const pxPerSec = 45; // speed control
      const durationSec = Math.max(4, distance / pxPerSec);
      setIsOverflowing(overflow > 1);
      setVars({
        ["--btn-marquee-distance" as any]: `${distance}px`,
        ["--btn-marquee-duration" as any]: `${durationSec.toFixed(2)}s`,
      });
    }, []);

    React.useEffect(() => {
      measure();
    }, [children, measure]);

    React.useEffect(() => {
      const ro =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(() => measure())
          : null;
      if (ro && containerRef.current) ro.observe(containerRef.current);
      if (ro && contentRef.current) ro.observe(contentRef.current);
      return () => {
        if (ro) {
          try {
            if (containerRef.current) ro.unobserve(containerRef.current);
            if (contentRef.current) ro.unobserve(contentRef.current);
            ro.disconnect();
          } catch {}
        }
      };
    }, [measure]);

    const handleEnter = (e: React.MouseEvent<HTMLButtonElement>) => {
      onMouseEnter?.(e);
      measure();
      setActive(true);
    };
    const handleLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
      onMouseLeave?.(e);
      setActive(false);
    };
    const handleFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
      onFocus?.(e);
      measure();
      setActive(true);
    };
    const handleBlur = (e: React.FocusEvent<HTMLButtonElement>) => {
      onBlur?.(e);
      setActive(false);
    };

    const enhancedChildren = React.Children.map(children, (child, idx) => {
      if (
        typeof child === "number" ||
        (typeof child === "string" && child.trim() !== "")
      ) {
        return (
          <span
            key={`btn-label-${idx}`}
            ref={containerRef}
            className="btn-label-container min-w-0 max-w-full"
            data-overflow={isOverflowing ? "true" : "false"}
            data-active={active ? "true" : "false"}
            style={vars}
          >
            <span ref={contentRef} className="btn-label-content">
              {child}
            </span>
          </span>
        );
      }
      return child as React.ReactNode;
    });

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref as any}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        {...rest}
      >
        {enhancedChildren}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
