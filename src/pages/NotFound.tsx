import { useLocation } from "react-router-dom";
import { useEffect } from "react";

/** The 404, in the site's own look: a sky ground, the number in the headline face, one ink button home. */
const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center bg-accent text-foreground">
      <div className="w-full px-4 py-16 min-[768px]:px-12">
        <h1 className="text-[124px] leading-[.9] tracking-[-.02em]">404</h1>
        <p className="mt-6 mb-8 text-[23px] font-semibold leading-snug">Oops! Page not found</p>
        <a href="/" className="inline-flex min-h-[60px] items-center bg-primary px-6 text-[20px] font-bold leading-none text-primary-foreground no-underline">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
