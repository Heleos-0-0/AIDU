import { supabase } from './supabase.js';

export async function submitContactConsultation({ name, email, company, message }) {
  const { data, error } = await supabase
    .from('contact_consultations')
    .insert({
      name: name.trim(),
      email: email.trim(),
      company: company?.trim() || null,
      message: message.trim(),
    })
    .select('id')
    .single();

  if (error) {
    console.error('Contact submission failed:', error.message, error.code);
    return { error: error.message };
  }

  return { success: true, id: data?.id };
}
