import path from "path";

const nextConfig = {
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@": path.resolve("./src"),
      "react-router-dom": path.resolve("./src/lib/router-compat.jsx"),
    };

    return config;
  },
};

export default nextConfig;
