tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        titulo: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'Segoe UI', 'Arial', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        dino: {
          forest: '#14251D',        
          'forest-alt': '#101E17',  
          card: '#1B3127',          
          'card-alt': '#223E31',    
          borda: '#29493A',         
          green: '#286344',         
          fossil: '#A8C686',        
          bone: '#E8E5D9',          
          'bone-suave': '#B8C2B6',  
          laranja: '#e8823a',
          'laranja-claro': '#f3a468',
          'laranja-escuro': '#b8611f',
        }
      },
      boxShadow: {
        card: '0 10px 30px rgba(0, 0, 0, 0.35)',
      },
      borderRadius: {
        atlas: '10px',
        'atlas-sm': '6px',
      }
    }
  }
};