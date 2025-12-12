interface CardProps {
  title?: string;
  description?: string;
  children?: React.ReactNode;
  className?: string;
}

export default function Card({
  title,
  description,
  children,
  className = '',
}: CardProps) {
  return (
    <div
      className={`
        p-6 rounded-lg border border-gray-200 shadow-sm
        dark:border-gray-700 dark:bg-gray-800
        bg-white hover:shadow-md transition-shadow
        ${className}
      `}
    >
      {title && <h3 className="text-lg font-semibold mb-2">{title}</h3>}
      {description && <p className="text-gray-600 dark:text-gray-300 mb-4">{description}</p>}
      {children}
    </div>
  );
}
