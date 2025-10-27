import { Configuration, FrontendApi } from '@ory/kratos-client'

const kratos = new FrontendApi(
  new Configuration({
    // URL publik Kratos yang telah kita siapkan di Docker
    basePath: 'http://localhost:4433', 
    baseOptions: {
      // Ini penting agar browser mengirim cookie sesi ke Kratos
      withCredentials: true,
    },
  }),
)

export default kratos