// Albo d'oro (foglio "Albo d'oro" della lega). A = apertura, C = clausura, U = unico.
// Ogni riga: anno, vincitore, secondo, ultimo.
window.ALBO = `
2008 A,Stokazzo FC,AC ESCUSSA,Stella Rossa
2008 C,CUBA LIBRE,AC ESCUSSA,DIO PORTO
2009 A,longobarda,AC ESCUSSA,DIO PORTO
2009 C,Stokazzo FC,spiderpork,Tranfolantus
2010 A,Stokazzo FC,Tranfolantus,Patapata
2010 C,Stokazzo FC,longobarda,spiderpork
2011 A,Stokazzo FC,longobarda,Stella Rossa
2011 C,Tranfolantus,longobarda,SuperPippo Team
2012 A,Patapata,Tranfolantus,longobarda
2012 C,CUBA LIBRE,longobarda,Stella Rossa
2013 A,CUBA LIBRE,spiderpork,longobarda
2013 C,longobarda,DIO PORTO,AC ESCUSSA
2014 A,Patapata,Tranfolantus,Stella Rossa
2014 C,SuperPippo Team,DIO PORTO,longobarda
2015 A,DIO PORTO,Patapata,Tranfolantus
2015 C,CUBA LIBRE,Stella Rossa,Tranfolantus
2016 A,AC ESCUSSA,DIO PORTO,Tranfolantus
2016 C,Patapata,Stokazzo FC,Tranfolantus
2017 A,Patapata,CUBA LIBRE,Stokazzo FC
2017 C,Patapata,longobarda,Stokazzo FC
2018 A,AC ESCUSSA,CUBA LIBRE,longobarda
2018 C,Stella Rossa,Tranfolantus,CUBA LIBRE
2019 A,Patapata,Stella Rossa,Stokazzo FC
2019 C,SuperPippo Team,CUBA LIBRE,Stokazzo FC
2020 A,spiderpork,Stokazzo FC,CUBA LIBRE
2020 C,Stokazzo FC,Tranfolantus,spiderpork
2024,Stokazzo FC,spiderpork,Patapata
2025,CUBA LIBRE,longobarda,Stokazzo FC
2026,Stella Rossa,Guinness team,SuperPippo Team
`.trim().split('\n').map(r => r.split(','));
