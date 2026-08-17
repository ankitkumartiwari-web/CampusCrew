import { supabase } from '../lib/supabase'

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function signUpStudent(params: {
  email: string
  password: string
  full_name: string
  department?: string
  year?: string
  college?: string
}) {
  const { email, password, ...meta } = params
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { ...meta, role: 'student' } },
  })
  if (error) throw error
  return data
}

export async function signUpTeacher(params: {
  email: string
  password: string
  full_name: string
  department?: string
  college?: string
  access_code: string
}) {
  const { email, password, access_code, ...meta } = params
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { ...meta, role: 'teacher' } },
  })
  if (error) throw error
  if (!data.user) throw new Error('Signup failed')

  const { data: valid, error: rpcError } = await supabase.rpc('validate_teacher_registration', {
    p_user_id: data.user.id,
    p_code: access_code,
  })
  if (rpcError) throw rpcError
  if (!valid) throw new Error('Invalid teacher access code')

  return data
}

export async function sendPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw error
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw error
}
