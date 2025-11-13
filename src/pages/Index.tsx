import { useState, useEffect } from "react";
import logo from "@/assets/logo.png";

const Index = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div 
        className={`flex justify-center transition-all duration-1000 ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        <img 
          src={logo} 
          alt="Disability Support Services" 
          className="w-full max-w-md h-auto"
        />
      </div>
    </div>
  );
};

export default Index;
