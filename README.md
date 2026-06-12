# PR2_Desenvolupament_App_Interactives
## Descripció
Focus Garden és una aplicació mòbil de concentració inspirada en la tècnica Pomodoro. 
L'usuari configura una sessió de temps i observa una flor virtual que creix a mesura que avança el temporitzador. 
A més, l'aplicació ofereix frases motivacionals aleatòries obtingudes d'una API externa gratuïta.

## Funcionalitats principals
- Temporitzador de concentració configurable (minuts)
- Canvas generatiu amb p5.js amb animació de flor
- Mode nit i mida visual configurable
- Vibració hàptica amb Capacitor
- Frases motivacionals amb API externa (Quotable.io)
- Emmagatzematge local de preferències amb Capacitor Preferences

## Instal·lació
1. Descomprimeix la carpeta `focus-garden-PR2`.
2. Obre una terminal a la carpeta del projecte.
3. Executa:
   npm install per instal·lar les dependències.
4. Per provar en navegador (opcional): npm run dev
5. Genera el build per Android:
   - npm run build
   - npx cap sync android
   - npx cap open android
6. A Android Studio selecciona un dispositiu o emulador i prem **Run ▶️**.

## Estructura del projecte
focus-garden-PR2/
├── android/ # Projecte natiu Android
├── public/ # Fitxers estàtics (p5.js, sons, fonts)
├── src/ # Codi font de l'App
│ ├── main.js # Lògica principal i API
│ └── sketch.js # Canvas p5.js
├── index.html # HTML principal
├── style.css # Estils de l'App
├── package.json
├── package-lock.json
├── capacitor.config.json
└── README.txt

## Notes sobre l'API
- API utilitzada: `https://api.quotable.io/random`
- Gratuïta i sense registre ni clau
- Retorna frases aleatòries en JSON amb els camps `content` i `author`
- Garantia de funcionament en navegador i Android

## Versió de proves
- Terminal utilitzat: [indica el teu terminal]
- Versió Android de prova: [indica la versió, ex: Android 12]

## Com utilitzar l'App
1. Configura minuts, mida visual i mode nit amb el botó ⚙️.
2. Prem **Començar** per iniciar la sessió.
3. Observa la flor que creix al canvas.
4. Prem **🌱 Buscar inspiració** per obtenir una frase motivacional aleatòria.
5. Quan finalitza el temps, el dispositiu vibra.

## Llicència
Aquest projecte està lliurat amb llicència MIT.

## Fonts i referències
- Capacitor: https://capacitorjs.com/
- p5.js: https://p5js.org/
- ViteJS: https://vitejs.dev/
- API Quotable: https://api.quotable.io/random
- Tutorial PR1 de l’assignatura
- Suport ChatGPT (OpenAI) per codi i integració API
