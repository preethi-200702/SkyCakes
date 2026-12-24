import { motion } from 'framer-motion';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-sky-900 to-sky-700 text-cloud-50 shadow-soft hover:from-sky-800 hover:to-sky-600',
  secondary:
    'border border-sky-900/18 bg-white/75 backdrop-blur-md text-sky-900 shadow-soft hover:border-sky-700/50 hover:bg-sky-50/90',
  ghost: 'text-sky-900 hover:bg-sky-100/60',
};

const SIZES = {
  sm: 'px-4 py-2 text-xs tracking-wider uppercase',
  md: 'px-6 py-3 text-sm tracking-wide',
  lg: 'px-8 py-3.5 text-sm tracking-wide',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  href,
  type = 'button',
  ...props
}) {
  const baseClasses = `inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 cursor-pointer ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`;

  if (href) {
    return (
      <motion.a
        href={href}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.98 }}
        className={baseClasses}
        {...props}
      >
        {children}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className={baseClasses}
      {...props}
    >
      {children}
    </motion.button>
  );
}
