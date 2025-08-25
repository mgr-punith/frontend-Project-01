"use client";

import { usePathname, useRouter } from "next/navigation";
import Logo from "./Logo";
import { useRef, useEffect } from "react";
import { gsap } from "gsap";

interface PageTransitionProps {
  children: React.ReactNode;
}

const PageTransition = ({ children }: PageTransitionProps) => {
  const Router = useRouter();
  const pathName = usePathname();
  const logoOverLayRef = useRef(null);
  const logoRef = useRef<SVGSVGElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const blockRef = useRef<HTMLDivElement[]>([]);
  const isTransitioning = useRef(false);

  // Move revealPage outside of coverPage and define it properly
  const revealPage = () => {
    if (!blockRef.current.length) return;
    
    gsap.set(blockRef.current, { scaleX: 1, transformOrigin: "right" });

    gsap.to(blockRef.current, {
      scaleX: 0,
      duration: 0.4,
      stagger: 0.02,
      ease: "power2.out",
      transformOrigin: "right",
      onComplete: () => {
        isTransitioning.current = false;
      },
    });
  };

  const coverPage = (url: string) => {
    const t1 = gsap.timeline({
      onComplete: () => {
        Router.push(url);
      },
    });

    if (!blockRef.current.length || !logoOverLayRef.current || !logoRef.current) {
      console.warn("One or more refs are not available");
      Router.push(url);
      return;
    }

    const pathElement = logoRef.current.querySelector("path");
    if (!pathElement) {
      console.warn("Path element not found in logoRef");
      Router.push(url);
      return;
    }

    t1.to(blockRef.current, {
      scaleX: 1,
      duration: 0.4,
      stagger: 0.02,
      ease: "power2.out",
      transformOrigin: "left",
    })
      .set(logoOverLayRef.current, { opacity: 1 }, "-=0.2")
      .set(
        pathElement,
        {
          strokeDashoffset: pathElement.getTotalLength(),
          fill: "transparent",
        },
        "-=0.25"
      )
      .to(
        pathElement, 
        {
          strokeDashoffset: 0,
          duration: 2,
          ease: "power2.inOut",
        },
        "-=0.5"
      )
      .to(
        pathElement, 
        {
          fill: "#e3e4d8",
          duration: 1,
          ease: "power2.out",
        },
        "-=0.5"
      )
      .to(logoOverLayRef.current, {
        opacity: 0,
        duration: 0.25,
        ease: "power2.out",
      });
  };

  useEffect(() => {
    const createBlock = () => {
      if (!overlayRef.current) return;

      // Clear existing content
      overlayRef.current.innerHTML = "";
      blockRef.current = [];

      // Create 20 blocks
      for (let i = 0; i < 20; i++) {
        const block = document.createElement("div");
        block.className = "block";
        overlayRef.current.appendChild(block);
        blockRef.current.push(block);
      }
    };

    createBlock();

    // Only set initial styles if blocks exist
    if (blockRef.current.length > 0) {
      gsap.set(blockRef.current, { scaleX: 0, transformOrigin: "left" });
    }

    if (logoRef.current) {
      const path = logoRef.current.querySelector("path");
      if (path) {
        const length = path.getTotalLength();
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
          fill: "transparent",
        });
      }
    }

    // Set logoOverlay initial state
    if (logoOverLayRef.current) {
      gsap.set(logoOverLayRef.current, { opacity: 0 });
    }

    revealPage();

    const handleRoutingChange = (url: string) => {
      if (isTransitioning.current) return;
      isTransitioning.current = true;
      coverPage(url);
    };

    // Store event listeners for proper cleanup
    const eventListeners: { link: Element; handler: (e: any) => void }[] = [];

    const links = document.querySelectorAll('a[href^="/"]');
    links.forEach((link) => {
      const clickHandler = (e: any) => {
        e.preventDefault();
        const href = e.currentTarget.href;
        const url = new URL(href).pathname;
        if (url !== pathName) {
          handleRoutingChange(url);
        }
      };

      link.addEventListener("click", clickHandler);
      eventListeners.push({ link, handler: clickHandler });
    });

    return () => {
      eventListeners.forEach(({ link, handler }) => {
        link.removeEventListener("click", handler);
      });
    };
  }, [Router, pathName]);

  return (
    <>
      <div ref={overlayRef} className="transition-overlay"></div>
      <div ref={logoOverLayRef} className="logo-overlay">
        <div className="logo-container">
          <Logo ref={logoRef} />
        </div>
      </div>
      {children}
    </>
  );
};

export default PageTransition;