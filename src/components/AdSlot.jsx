import { useEffect, useRef } from 'react';
import { supabase } from '@/api/supabaseClient';
import { adSetup } from '@/lib/commerce';
const setup = adSetup(import.meta.env);
export default function AdSlot() {
  const root = useRef(null);
  useEffect(() => {
    const cmp = Reflect.get(window, 'ffhConsent');
    if (
      !setup ||
      !root.current ||
      !cmp?.subscribe ||
      !cmp?.allowed ||
      !cmp?.open ||
      Reflect.get(navigator, 'globalPrivacyControl')
    )
      return;
    const el = root.current;
    let loaded = false,
      disposed = false,
      visible = false;
    async function request() {
      if (disposed || !visible || loaded || cmp.allowed() !== true) return;
      const { data, error } = await supabase
        .from('ad_settings')
        .select('enabled')
        .eq('singleton', true)
        .maybeSingle();
      if (
        disposed ||
        loaded ||
        error ||
        data?.enabled !== true ||
        cmp.allowed() !== true
      )
        return;
      loaded = true;
      if (!document.getElementById('ffh-ad-loader')) {
        const script = document.createElement('script');
        script.id = 'ffh-ad-loader';
        script.async = true;
        script.crossOrigin = 'anonymous';
        script.src =
          'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' +
          setup.publisher;
        document.head.appendChild(script);
      }
      const queue = Reflect.get(window, 'adsbygoogle') || [];
      Reflect.set(window, 'adsbygoogle', queue);
      queue.push({});
    }
    const off = cmp.subscribe(() => {
      if (loaded && cmp.allowed() !== true) window.location.reload();
      else void request();
    });
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) void request();
      },
      { rootMargin: '200px' },
    );
    observer.observe(el);
    return () => {
      disposed = true;
      observer.disconnect();
      off?.();
    };
  }, []);
  if (!setup || !Reflect.get(window, 'ffhConsent')?.allowed) return null;
  return (
    <aside
      ref={root}
      className="my-10 h-[290px] text-center"
      aria-label="Advertisement"
    >
      <span className="block text-sm text-muted-foreground mb-2">
        Advertisement
      </span>
      <ins
        className="adsbygoogle mx-auto block w-full max-w-[728px] h-[250px]"
        data-ad-client={setup.publisher}
        data-ad-slot={setup.slot}
      />
    </aside>
  );
}
