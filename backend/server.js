/**
 * ENSAO LaTeX Generator - Backend Server v7.0 FINAL
 * Compilation PDF GRATUITE avec LaTeX.Online - AUCUNE CLÉ API NÉCESSAIRE
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');
const AIService = require('./config/aiService');

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8000',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const aiService = new AIService();

app.get('/api/health', (req, res) => {
  const providerInfo = aiService.getProviderInfo();
  res.json({
    status: 'OK',
    message: 'Backend ENSAO LaTeX Generator opérationnel',
    version: '7.0.0 FINAL - GRATUIT',
    features: {
      latexGeneration: true,
      pdfCompilation: true,
      service: 'LaTeX.Online (FREE)'
    },
    provider: {
      active: process.env.AI_PROVIDER || 'groq',
      info: providerInfo
    },
    pdfCompiler: {
      service: 'LaTeX.Online',
      cost: 'GRATUIT - Pas de clé API nécessaire',
      url: 'https://latexonline.cc'
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/generate-latex', async (req, res) => {
  try {
    const { message, apiKey } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({
        error: 'Le message ne peut pas être vide'
      });
    }

    console.log('📝 Génération LaTeX...');
    const latexCode = await aiService.generateLatex(message, apiKey);
    console.log('✅ LaTeX généré');

    res.json({
      success: true,
      latex: latexCode,
      provider: process.env.AI_PROVIDER || 'groq',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Erreur:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/api/test-connection', async (req, res) => {
  try {
    const { provider, apiKey } = req.body;
    console.log(`🧪 Test: \${provider}`);
    const result = await aiService.testConnection(provider, apiKey);
    res.json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.get('/api/providers', (req, res) => {
  const providers = [
    {
      id: 'groq',
      name: 'Groq',
      description: 'Ultra rapide - Recommandé ⭐',
      url: 'https://console.groq.com',
      free: true,
      recommended: true
    }
  ];

  res.json({
    providers,
    current: process.env.AI_PROVIDER || 'groq'
  });
});

/**
 * COMPILATION PDF avec LaTeX.Online (GRATUIT - PAS DE CLÉ API NÉCESSAIRE)
 * Service: https://latexonline.cc/
 */

  const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

app.post('/api/compile-pdf', async (req, res) => {
  try {
    let { latexCode } = req.body;

    if (!latexCode || !latexCode.includes('\\documentclass')) {
      return res.status(400).json({ error: 'LaTeX invalide' });
    }

    // Nettoyage
    latexCode = latexCode
      .replace(/^```latex\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '');

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'latex-'));
    const texPath = path.join(tmpDir, 'doc.tex');

    fs.writeFileSync(texPath, latexCode, 'utf8');

    exec(
      `pdflatex -interaction=nonstopmode doc.tex`,
      { cwd: tmpDir },
      (err) => {
        if (err) {
          return res.status(500).json({ error: 'Erreur compilation LaTeX' });
        }

        const pdfPath = path.join(tmpDir, 'doc.pdf');
        const pdfBuffer = fs.readFileSync(pdfPath);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=rapport.pdf');
        res.send(pdfBuffer);
      }
    );

  } catch (e) {
    res.status(500).json({ error: 'Erreur serveur PDF' });
  }
});



app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route non trouvée'
  });
});

app.use((err, req, res, next) => {
  console.error('💥 Erreur:', err);
  res.status(500).json({
    error: 'Erreur serveur',
    message: err.message
  });
});

app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║   🎓 ENSAO LaTeX Generator v7.0 FINAL              ║');
  console.log('║   🆓 Compilation PDF GRATUITE (LaTeX.Online)       ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  console.log(`🚀 Port: ${PORT}`);
  console.log('✅ Service PDF: LaTeX.Online (GRATUIT)');
  console.log('\n✅ Prêt !\n');
});

module.exports = app;
