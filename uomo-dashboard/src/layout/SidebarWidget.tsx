export default function SidebarWidget() {
  return (
    <div
      className={`
        mx-auto mb-8 w-full max-w-60 rounded-2xl border border-gray-200 bg-white px-4 py-5 text-center shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-white/5`}
    >
      <h2 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white">
        Need Help?
      </h2>
      <p className="mb-4 text-sm text-gray-600 dark:text-slate-300">
        Contact us{" "}
        <a
          href="tel:01617194405"
          className="text-cyan-700 hover:text-cyan-600 dark:text-cyan-300 dark:hover:text-cyan-200"
        >
          01617194405
        </a>{" "}
        or email at{" "}
        <a
          href="mailto:wasimmahamodraza@gmail.com"
          className="text-cyan-700 hover:text-cyan-600 dark:text-cyan-300 dark:hover:text-cyan-200"
        >
          wasimmahamodraza@gmail.com
        </a>
      </p>
      <a
        href="https://mdwasim.online"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center rounded-lg border border-cyan-200 bg-cyan-50 px-4 py-2 text-sm font-medium text-cyan-800 transition hover:bg-cyan-100 focus:outline-none focus:ring-2 focus:ring-cyan-300 focus:ring-offset-2 focus:ring-offset-white dark:border-white/20 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 dark:focus:ring-offset-slate-900"
      >
        Website
      </a>
    </div>
  );
}
