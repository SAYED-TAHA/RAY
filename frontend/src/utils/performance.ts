// Performance optimization utilities

export const debounce = <T extends (...args: any[]) => void>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

export const throttle = <T extends (...args: any[]) => void>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let lastCall = 0;
  return (...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      func(...args);
    }
  };
};

export const memoize = <T extends (...args: any[]) => any>(
  func: T,
  keyGenerator?: (...args: Parameters<T>) => string
): T => {
  const cache = new Map<string, ReturnType<T>>();
  
  return ((...args: Parameters<T>) => {
    const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = func(...args);
    cache.set(key, result);
    
    // Limit cache size
    if (cache.size > 100) {
      const firstKey = cache.keys().next().value;
      if (firstKey) {
        cache.delete(firstKey);
      }
    }
    
    return result;
  }) as T;
};

// Optimized localStorage operations
export const storage = {
  get: (key: string, defaultValue: any = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },
  
  set: (key: string, value: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Storage error:', error);
    }
  },
  
  remove: (key: string) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Storage error:', error);
    }
  }
};

// Fast cart operations
export const fastCart = {
  get: () => storage.get('ray-cart', []),
  set: (cart: any[]) => storage.set('ray-cart', cart),
  addItem: (cart: any[], item: any) => {
    const id = item?.id;
    if (id === undefined || id === null) return cart;

    const existingIndex = cart.findIndex((i: any) => i?.id === id);
    if (existingIndex >= 0) {
      const existing = cart[existingIndex];
      const currentQty = (existing?.quantity ?? existing?.qty ?? 1) as number;
      const nextQty = currentQty + 1;
      return cart.map((i: any, idx: number) =>
        idx === existingIndex ? { ...existing, quantity: nextQty, qty: nextQty } : i
      );
    }

    const initialQty = (item?.quantity ?? item?.qty ?? 1) as number;
    return [...cart, { ...item, quantity: initialQty, qty: initialQty }];
  },
  removeItem: (cart: any[], id: any) => cart.filter((item: any) => item?.id !== id),
  add: (item: any) => {
    const cart = fastCart.get();
    const existing = cart.find((i: any) => i.id === item.id);
    
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    
    fastCart.set(cart);
    return cart;
  },
  remove: (id: number) => {
    const cart = fastCart.get().filter((item: any) => item.id !== id);
    fastCart.set(cart);
    return cart;
  },
  update: (id: number, qty: number) => {
    const cart = fastCart.get().map((item: any) => 
      item.id === id ? { ...item, qty } : item
    );
    fastCart.set(cart);
    return cart;
  },
  clear: () => {
    fastCart.set([]);
    return [];
  },
  count: () => fastCart.get().reduce((total: number, item: any) => total + item.qty, 0),
  total: () => fastCart.get().reduce((total: number, item: any) => total + (item.price * item.qty), 0)
};

// Event emitter for cart updates
export const cartEvents = {
  listeners: new Set<(...args: any[]) => void>(),
  
  subscribe: (callback: (...args: any[]) => void) => {
    cartEvents.listeners.add(callback);
    return () => cartEvents.listeners.delete(callback);
  },
  
  emit: (...args: any[]) => {
    cartEvents.listeners.forEach(callback => {
      try {
        callback(...args);
      } catch (error) {
        console.error('Event listener error:', error);
      }
    });
  }
};

// Performance monitoring
export const performanceMonitor = {
  mark: (name: string) => {
    if (typeof window !== 'undefined' && window.performance) {
      window.performance.mark(name);
    }
  },
  
  measure: (name: string, startMark: string, endMark: string) => {
    if (typeof window !== 'undefined' && window.performance) {
      window.performance.measure(name, startMark, endMark);
      const measure = window.performance.getEntriesByName(name)[0];
      return measure ? measure.duration : 0;
    }
    return 0;
  },
  
  getNavigationTiming: () => {
    if (typeof window !== 'undefined' && window.performance) {
      const timing = window.performance.timing;
      return {
        domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
        loadComplete: timing.loadEventEnd - timing.navigationStart,
        firstPaint: timing.responseStart - timing.navigationStart
      };
    }
    return null;
  }
};

// Optimized image loading
export const optimizedImage = {
  preload: (src: string) => {
    if (typeof window !== 'undefined') {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = src;
      document.head.appendChild(link);
    }
  },
  
  lazyLoad: (img: HTMLImageElement, src: string) => {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              img.src = src;
              observer.unobserve(img);
            }
          });
        },
        { rootMargin: '50px' }
      );
      observer.observe(img);
    } else {
      img.src = src;
    }
  }
};

// Fast array operations
export const arrayUtils = {
  unique: <T>(arr: T[]): T[] => Array.from(new Set(arr)),
  chunk: <T>(arr: T[], size: number): T[][] => {
    const chunks: T[][] = [];
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  },
  flatten: <T>(arr: (T | T[])[]): T[] => {
    return arr.reduce<T[]>((acc, val) => acc.concat(val), []);
  }
};

// Optimized string operations
export const stringUtils = {
  truncate: (str: string, length: number, suffix = '...') => {
    return str.length > length ? str.substring(0, length) + suffix : str;
  },
  slugify: (str: string) => {
    return str
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
};

// Fast DOM operations
export const domUtils = {
  ready: (fn: () => void) => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  },
  
  batchUpdate: (updates: (() => void)[]) => {
    requestAnimationFrame(() => {
      updates.forEach(update => update());
    });
  }
};
