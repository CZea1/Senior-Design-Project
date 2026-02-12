export function LoginPage() {
  let username: string = '';
  let password: string = '';

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Login attempt:', username, password);
    // signIn function would go here when authentication.ts is available
  };

  return (
    <div className="flex-grow flex items-center justify-center bg-gray-50 min-h-screen">
      <div className="bg-white p-8 rounded-lg border border-gray-200 w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">Login</h1>
        <form method="POST" onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <input 
              name="username/email" 
              placeholder="Username/Email" 
              onChange={e => (username = e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <input 
              type="password" 
              name="password" 
              placeholder="Password" 
              onChange={e => (password = e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <button 
            type="submit"
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}
