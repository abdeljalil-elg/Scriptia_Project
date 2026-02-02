/**
 * Service IA - Gestion des différentes APIs gratuites
 * Supporte: Groq, Hugging Face, Cohere, Together AI, Mistral
 */

const axios = require('axios');
const { ENSAO_SYSTEM_PROMPT } = require('./ensaoPrompt');

class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'groq';
  }

  /**
   * Méthode principale pour générer du LaTeX
   */
  async generateLatex(userMessage, apiKey = null) {
    const key = apiKey || this.getApiKey();
    
    if (!key) {
      throw new Error('Clé API manquante. Veuillez configurer votre clé API.');
    }

    try {
      switch (this.provider.toLowerCase()) {
        case 'groq':
          return await this.callGroq(userMessage, key);
        
        case 'huggingface':
          return await this.callHuggingFace(userMessage, key);
        
        case 'cohere':
          return await this.callCohere(userMessage, key);
        
        case 'together':
          return await this.callTogether(userMessage, key);
        
        case 'mistral':
          return await this.callMistral(userMessage, key);
        
        default:
          throw new Error(`Provider non supporté: ${this.provider}`);
      }
    } catch (error) {
      console.error('Erreur génération LaTeX:', error.message);
      throw error;
    }
  }

  /**
   * GROQ API (RECOMMANDÉ - Gratuit et ultra rapide)
   * Modèle: llama-3.3-70b-versatile ou mixtral-8x7b-32768
   */
  async callGroq(userMessage, apiKey) {
    try {
      const response = await axios.post(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          model: 'llama-3.3-70b-versatile', // Très performant pour le LaTeX
          messages: [
            { role: 'system', content: ENSAO_SYSTEM_PROMPT },
            { role: 'user', content: userMessage }
          ],
          temperature: 0.3,
          max_tokens: 8000,
          top_p: 1,
          stream: false
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      throw new Error(`Groq API Error: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  /**
   * HUGGING FACE Inference API
   * Modèle: mistralai/Mixtral-8x7B-Instruct-v0.1
   */
  async callHuggingFace(userMessage, apiKey) {
    try {
      const fullPrompt = `${ENSAO_SYSTEM_PROMPT}\n\nUtilisateur: ${userMessage}\n\nAssistant:`;
      
      const response = await axios.post(
        'https://api-inference.huggingface.co/models/mistralai/Mixtral-8x7B-Instruct-v0.1',
        {
          inputs: fullPrompt,
          parameters: {
            max_new_tokens: 8000,
            temperature: 0.3,
            top_p: 0.95,
            return_full_text: false
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      return response.data[0].generated_text;
    } catch (error) {
      throw new Error(`Hugging Face API Error: ${error.response?.data?.error || error.message}`);
    }
  }

  /**
   * COHERE API
   * Modèle: command
   */
  async callCohere(userMessage, apiKey) {
    try {
      const response = await axios.post(
        'https://api.cohere.ai/v1/chat',
        {
          model: 'command',
          message: userMessage,
          preamble: ENSAO_SYSTEM_PROMPT,
          temperature: 0.3,
          max_tokens: 8000
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      return response.data.text;
    } catch (error) {
      throw new Error(`Cohere API Error: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * TOGETHER AI API
   * Modèle: mistralai/Mixtral-8x7B-Instruct-v0.1
   */
  async callTogether(userMessage, apiKey) {
    try {
      const response = await axios.post(
        'https://api.together.xyz/v1/chat/completions',
        {
          model: 'mistralai/Mixtral-8x7B-Instruct-v0.1',
          messages: [
            { role: 'system', content: ENSAO_SYSTEM_PROMPT },
            { role: 'user', content: userMessage }
          ],
          temperature: 0.3,
          max_tokens: 8000
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      throw new Error(`Together AI Error: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  /**
   * MISTRAL AI API
   * Modèle: mistral-small-latest
   */
  async callMistral(userMessage, apiKey) {
    try {
      const response = await axios.post(
        'https://api.mistral.ai/v1/chat/completions',
        {
          model: 'mistral-small-latest',
          messages: [
            { role: 'system', content: ENSAO_SYSTEM_PROMPT },
            { role: 'user', content: userMessage }
          ],
          temperature: 0.3,
          max_tokens: 8000
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );

      return response.data.choices[0].message.content;
    } catch (error) {
      throw new Error(`Mistral AI Error: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Récupérer la clé API depuis les variables d'environnement
   */
  getApiKey() {
    switch (this.provider.toLowerCase()) {
      case 'groq':
        return process.env.GROQ_API_KEY;
      case 'huggingface':
        return process.env.HUGGINGFACE_API_KEY;
      case 'cohere':
        return process.env.COHERE_API_KEY;
      case 'together':
        return process.env.TOGETHER_API_KEY;
      case 'mistral':
        return process.env.MISTRAL_API_KEY;
      default:
        return null;
    }
  }

  /**
   * Tester la connexion à l'API
   */
  async testConnection(provider, apiKey) {
    const originalProvider = this.provider;
    this.provider = provider;

    try {
      const testMessage = "Génère juste le début d'une page de garde LaTeX ENSAO (5 lignes maximum)";
      const result = await this.generateLatex(testMessage, apiKey);
      
      this.provider = originalProvider;
      return {
        success: true,
        message: 'Connexion réussie !',
        preview: result.substring(0, 200)
      };
    } catch (error) {
      this.provider = originalProvider;
      return {
        success: false,
        message: error.message
      };
    }
  }

  /**
   * Obtenir les informations sur le provider actuel
   */
  getProviderInfo() {
    const providers = {
      groq: {
        name: 'Groq',
        description: 'Ultra rapide et gratuit - Recommandé',
        url: 'https://console.groq.com',
        models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768']
      },
      huggingface: {
        name: 'Hugging Face',
        description: 'Gratuit avec rate limits',
        url: 'https://huggingface.co/settings/tokens',
        models: ['Mixtral-8x7B-Instruct']
      },
      cohere: {
        name: 'Cohere',
        description: 'Version gratuite disponible',
        url: 'https://dashboard.cohere.com/api-keys',
        models: ['command']
      },
      together: {
        name: 'Together AI',
        description: 'Offre gratuite généreuse',
        url: 'https://api.together.xyz/settings/api-keys',
        models: ['Mixtral-8x7B-Instruct']
      },
      mistral: {
        name: 'Mistral AI',
        description: 'API gratuite disponible',
        url: 'https://console.mistral.ai/',
        models: ['mistral-small-latest']
      }
    };

    return providers[this.provider.toLowerCase()] || null;
  }
}

module.exports = AIService;
