const Schema = require('./core/schema');
const { CodexStore } = require('./core/codex-store');
const { GU_LIST } = require('./data/gu');
const { CHARACTER_LIST } = require('./data/characters');
const { EVENT_LIST } = require('./data/events');
const { RELATION_LIST, GRAPH_PRESETS } = require('./data/relations');
const { RENZU_CHAPTERS } = require('./data/renzu-meta');
const { POEM_LIST, POEM_CATEGORIES } = require('./data/poems');
const { RECIPE_LIST, REFINEMENT_CHAINS } = require('./data/recipes');

App({
  globalData: {
    schema: Schema,
    store: null,
    pendingGraphFocusId: ''
  },

  onLaunch() {
    this.globalData.store = new CodexStore({
      gu: GU_LIST,
      characters: CHARACTER_LIST,
      events: EVENT_LIST,
      relations: RELATION_LIST,
      presets: GRAPH_PRESETS,
      renzuMeta: RENZU_CHAPTERS,
      poems: POEM_LIST,
      poemCategories: POEM_CATEGORIES,
      recipes: RECIPE_LIST,
      refinementChains: REFINEMENT_CHAINS
    });
  },

  getStore() {
    if (!this.globalData.store) {
      this.onLaunch();
    }
    return this.globalData.store;
  }
});
