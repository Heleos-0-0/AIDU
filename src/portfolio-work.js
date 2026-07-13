import { supabase } from './supabase.js';

export const PORTFOLIO_BUCKET = 'portfolio';

export function getPortfolioImageUrl(imagePath) {
  if (!imagePath) return '';
  const { data } = supabase.storage.from(PORTFOLIO_BUCKET).getPublicUrl(imagePath);
  return data.publicUrl;
}

export async function fetchPublishedWork() {
  const { data, error } = await supabase
    .from('portfolio_work')
    .select('id, title, description, project_url, image_path, tag, highlight, sort_order, created_at')
    .eq('is_published', true)
    .order('sort_order', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to load portfolio work:', error.message);
    return { error: error.message, items: [] };
  }

  return { items: data || [] };
}

export async function fetchAllWork() {
  const { data, error } = await supabase
    .from('portfolio_work')
    .select('*')
    .order('sort_order', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    return { error: error.message, items: [] };
  }

  return { items: data || [] };
}

export async function uploadPortfolioImage(file) {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (error) {
    return { error: error.message };
  }

  return { path: filePath };
}

export async function createWorkItem({ title, description, projectUrl, imagePath, tag, highlight }) {
  const { data, error } = await supabase
    .from('portfolio_work')
    .insert({
      title: title.trim(),
      description: description.trim(),
      project_url: projectUrl?.trim() || null,
      image_path: imagePath,
      tag: tag?.trim() || null,
      highlight: highlight?.trim() || null,
      is_published: true,
    })
    .select('*')
    .single();

  if (error) {
    return { error: error.message };
  }

  return { item: data };
}

export async function deleteWorkItem(item) {
  if (item.image_path) {
    await supabase.storage.from(PORTFOLIO_BUCKET).remove([item.image_path]);
  }

  const { error } = await supabase
    .from('portfolio_work')
    .delete()
    .eq('id', item.id);

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPublicWorkCard(item) {
  const imageUrl = getPortfolioImageUrl(item.image_path);
  const tag = item.tag?.trim();
  const highlight = item.highlight?.trim();
  const projectUrl = item.project_url?.trim();
  const linkStart = projectUrl
    ? `<a href="${escapeHtml(projectUrl)}" class="work-card-link" target="_blank" rel="noopener noreferrer">`
    : '<div class="work-card-link work-card-link--static">';
  const linkEnd = projectUrl ? '</a>' : '</div>';

  return `
    <article class="work-card reveal">
      ${linkStart}
        <div class="work-preview work-preview--image">
          <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(item.title)}" class="work-image" loading="lazy" />
          ${tag ? `<span class="work-tag">${escapeHtml(tag)}</span>` : ''}
        </div>
        <div class="work-info">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
          <div class="work-meta">
            ${highlight ? `<span>${escapeHtml(highlight)}</span>` : '<span>Live project</span>'}
            ${projectUrl ? '<span class="work-link">View site →</span>' : ''}
          </div>
        </div>
      ${linkEnd}
    </article>
  `;
}

export function renderStaffWorkCard(item) {
  const imageUrl = getPortfolioImageUrl(item.image_path);

  return `
    <article class="portfolio-manage-card" data-id="${item.id}" data-image-path="${escapeHtml(item.image_path || '')}">
      <button type="button" class="portfolio-manage-delete" aria-label="Delete project" title="Delete project">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 001 1h8a1 1 0 001-1l1-12M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2"/>
        </svg>
      </button>
      <div class="portfolio-manage-preview">
        <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(item.title)}" loading="lazy" />
      </div>
      <div class="portfolio-manage-info">
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description)}</p>
        ${item.project_url ? `<a href="${escapeHtml(item.project_url)}" target="_blank" rel="noopener noreferrer" class="portfolio-manage-link">View live site →</a>` : ''}
        <div class="portfolio-manage-meta">
          ${item.tag ? `<span>${escapeHtml(item.tag)}</span>` : ''}
          ${item.highlight ? `<span>${escapeHtml(item.highlight)}</span>` : ''}
        </div>
      </div>
    </article>
  `;
}
