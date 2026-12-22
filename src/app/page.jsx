import React from 'react';
import Hero from '../components/sections/Hero';
import MultiWindowDisplay from '../components/sections/MultiWindowDisplay';
import Product_display from '../components/sections/Product_display';
import Brief from '../components/sections/Brief';
export default function Home() {
  return (
    <>
     
      <Hero />
      <MultiWindowDisplay />
      <Product_display theme="Trending" />
      <Product_display theme="Suggestion" />
      
    </>
  );
}
