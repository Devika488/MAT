import React, { useEffect, useState } from 'react';

// The API runs on free hosting that sleeps, so explain a long first load
const LoadingMessage: React.FC<{ text: string }> = ({ text }) => {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="loading-state" role="status">
      {isSlow ? 'This demo was inactive, so its free server is waking up. This usually takes about a minute. Please keep this page open.' : text}
    </div>
  );
};

export default LoadingMessage;
