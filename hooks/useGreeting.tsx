// Powered by OnSpace.AI
import { useEffect, useState } from 'react';

interface Greeting {
  text: string;
  icon: string; // MaterialCommunityIcons
}

function computeGreeting(): Greeting {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Good Morning, Fan!', icon: 'weather-sunny' };
  if (h < 17) return { text: 'Good Afternoon, Fan!', icon: 'white-balance-sunny' };
  if (h < 21) return { text: 'Good Evening, Fan!', icon: 'weather-sunset' };
  return { text: 'Good Night, Fan!', icon: 'weather-night' };
}

export function useGreeting(): Greeting {
  const [greeting, setGreeting] = useState<Greeting>(computeGreeting());
  useEffect(() => {
    const id = setInterval(() => setGreeting(computeGreeting()), 60 * 1000);
    return () => clearInterval(id);
  }, []);
  return greeting;
}
