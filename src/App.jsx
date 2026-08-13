import React, { useState, useMemo, useEffect } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HomePage from '@/components/home/HomePage';
import PostList from '@/components/blog/PostList';
import MarkdownArticle from '@/components/blog/MarkdownArticle';
import ProjectsPage from '@/components/projects/ProjectsPage';
import ResumePage from '@/components/resume/ResumePage';
import ContactPage from '@/components/contact/ContactPage';

import { parseAllPosts } from '@/content/postsLoader';
import { CATEGORIES, UI_TEXT } from '@/data/siteData';

const allPostsMap = parseAllPosts();

function getInitialStateFromHash() {
  // Handle SPA 404 redirect string (?/blog/slug -> #/blog/slug)
  const search = window.location.search;
  if (search && search.startsWith('?/')) {
    const cleanPath = search.slice(2).replace(/&.*$/, '');
    window.history.replaceState(null, '', window.location.pathname + '#/' + cleanPath);
  }

  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { activeTab: 'home', selectedSlug: null };

  const parts = hash.split('/');
  if (parts[0] === 'blog' && parts[1]) {
    return { activeTab: 'blog', selectedSlug: parts[1] };
  }
  if (['home', 'blog', 'projects', 'resume', 'contact'].includes(parts[0])) {
    return { activeTab: parts[0], selectedSlug: null };
  }
  return { activeTab: 'home', selectedSlug: null };
}

export default function App() {
  const [lang, setLang] = useState('zh');
  const [activeTab, setActiveTab] = useState(() => getInitialStateFromHash().activeTab);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSlug, setSelectedSlug] = useState(() => getInitialStateFromHash().selectedSlug);

  const t = UI_TEXT[lang];

  useEffect(() => {
    const handleHashChange = () => {
      const { activeTab: newTab, selectedSlug: newSlug } = getInitialStateFromHash();
      setActiveTab(newTab);
      setSelectedSlug(newSlug);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const currentPosts = useMemo(() => {
    return allPostsMap[lang].length > 0 ? allPostsMap[lang] : allPostsMap.zh;
  }, [lang]);

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'all') return currentPosts;

    return currentPosts.filter(p => {
      if (lang === 'en') {
        const catObj = CATEGORIES.find(c => c.id === p.category || c.en === p.category);
        const targetCat = CATEGORIES.find(c => c.id === selectedCategory);
        return catObj && targetCat && catObj.id === targetCat.id;
      }
      return p.category === selectedCategory;
    });
  }, [currentPosts, selectedCategory, lang]);

  const selectedPost = useMemo(() => {
    return currentPosts.find(p => p.slug === selectedSlug);
  }, [currentPosts, selectedSlug]);

  useEffect(() => {
    if (selectedSlug && selectedPost) {
      document.title = `${selectedPost.title} | Jonah Yian`;
      window.location.hash = `#/blog/${selectedSlug}`;
    } else {
      const tabTitleMap = {
        home: 'Jonah Yian | AI Engineer & Personal Blog',
        blog: 'Blog | Jonah Yian',
        projects: 'Projects | Jonah Yian',
        resume: 'Resume | Jonah Yian',
        contact: 'Contact | Jonah Yian',
      };
      document.title = tabTitleMap[activeTab] || 'Jonah Yian';
      if (activeTab === 'home') {
        if (window.location.hash) history.replaceState(null, '', window.location.pathname);
      } else {
        window.location.hash = `#/${activeTab}`;
      }
    }
  }, [activeTab, selectedSlug, selectedPost]);

  const handleNavigate = (tabId) => {
    setActiveTab(tabId);
    setSelectedSlug(null);
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-zinc-200 font-sans selection:bg-amber-500 selection:text-zinc-950">
      <Header
        lang={lang}
        activeTab={activeTab}
        selectedSlug={selectedSlug}
        onNavigate={handleNavigate}
        onLanguageChange={setLang}
      />

      <main className="max-w-5xl mx-auto px-6 py-12">
        {selectedSlug && selectedPost ? (
          <MarkdownArticle
            post={selectedPost}
            backLabel={t.backToList}
            onBack={() => setSelectedSlug(null)}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomePage
                lang={lang}
                posts={currentPosts}
                onNavigate={handleNavigate}
                onSelectPost={setSelectedSlug}
              />
            )}

            {activeTab === 'blog' && (
              <PostList
                lang={lang}
                posts={filteredPosts}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onSelectPost={setSelectedSlug}
              />
            )}

            {activeTab === 'projects' && (
              <ProjectsPage lang={lang} />
            )}

            {activeTab === 'resume' && (
              <ResumePage lang={lang} />
            )}

            {activeTab === 'contact' && (
              <ContactPage lang={lang} />
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
