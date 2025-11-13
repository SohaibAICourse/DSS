import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    console.log('Creating default users...')

    // Create admin user
    const { data: adminData, error: adminError } = await supabaseClient.auth.admin.createUser({
      email: 'admin@obir.local',
      password: 'admin',
      email_confirm: true,
      user_metadata: {
        username: 'admin'
      }
    })

    if (adminError) {
      console.error('Error creating admin user:', adminError)
    } else if (adminData.user) {
      console.log('Admin user created:', adminData.user.id)
      
      // Insert profile
      await supabaseClient.from('profiles').insert({
        id: adminData.user.id,
        username: 'admin',
        full_name: 'System Administrator'
      })

      // Insert role
      await supabaseClient.from('user_roles').insert({
        user_id: adminData.user.id,
        role: 'admin'
      })
    }

    // Create client user
    const { data: clientData, error: clientError } = await supabaseClient.auth.admin.createUser({
      email: 'client@obir.local',
      password: 'client',
      email_confirm: true,
      user_metadata: {
        username: 'client'
      }
    })

    if (clientError) {
      console.error('Error creating client user:', clientError)
    } else if (clientData.user) {
      console.log('Client user created:', clientData.user.id)
      
      // Insert profile
      await supabaseClient.from('profiles').insert({
        id: clientData.user.id,
        username: 'client',
        full_name: 'Test Client'
      })

      // Insert role
      await supabaseClient.from('user_roles').insert({
        user_id: clientData.user.id,
        role: 'client'
      })
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        message: 'Default users created successfully',
        admin: adminData?.user?.id,
        client: clientData?.user?.id
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
  } catch (error) {
    console.error('Error in setup-default-users:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})
