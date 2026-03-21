import { motion } from "framer-motion";

const PageLoadingSkeleton = () => (
  <div className="min-h-screen">
    <div className="container mx-auto px-6 pt-20 space-y-8">
      {/* Hero skeleton */}
      <div className="space-y-4">
        <motion.div
          className="h-12 w-3/4 rounded-lg bg-surface-high"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
        <motion.div
          className="h-6 w-1/2 rounded-lg bg-surface-high"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity, delay: 0.1 }}
        />
      </div>
      {/* Grid skeleton */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="h-48 rounded-xl bg-surface-high"
            animate={{ opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
          />
        ))}
      </div>
    </div>
  </div>
);

export default PageLoadingSkeleton;
