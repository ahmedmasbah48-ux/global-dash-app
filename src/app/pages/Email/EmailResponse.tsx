import { useState, useEffect } from 'react'
import { useFormik } from 'formik'
import { useParams } from 'react-router-dom'
import { frCustomeErrorNotify, successNotify } from '@mbs-dev/react-helpers'
import { initEmail } from '../../helpers/validation/FormikHelper'
import { emailSchema } from '../../helpers/validation/YupSchema'
import { apiUrl } from '../../helpers/Helpers'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'
import CardHeader from '../../components/CardHeader'

const EmailResponse: React.FC = () => {

  const [isloading, setIsLoading] = useState(false)
  const { id } = useParams()
  const { apiRequest } = useApiRequest()

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/user_emails/${id}.json`,
        method: 'GET',
      })

      setValues({
        email: response.data.email,
        subject: response.data.subject,
        message: response.data.title,
      })

    } catch {
      frCustomeErrorNotify()
    }
  }
  useEffect(() => {
    fetchData()
  }, [])


  const formik = useFormik({
    initialValues: initEmail,
    validationSchema: emailSchema,
    onSubmit: async (values) => {

      try {
        setIsLoading(true)
        const formData = new FormData()
        formData.append('email', values.email)
        formData.append('subject', values.subject)
        formData.append('message', values.message)
        const data = { getResponse: 1 }

        const response = await apiRequest({
          route: `${apiUrl}/email-response`,
          method: 'POST',
          data: formData,
        })


        if (response.status === 200) {
          successNotify('Message envoyé')
          setIsLoading(false)
          const response = await apiRequest({
            route: `${apiUrl}/user_emails/${id}`,
            method: 'PUT',
            headers: {
              "Content-Type": "application/json"
            },
            data: data,
          })
        }


      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }

    },
  })

  const {
    touched,
    errors,
    values,
    handleChange,
    handleBlur,
    handleSubmit,
    setValues
  } = formik


  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='repondre' label='Repondre' />

      <div id='repondre' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>

            <div className='row mb-6'>
              <div className='col-lg-12'>
                <div className='row'>
                  <div className='col-lg-6 col-md-6 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Email</label>

                    <input
                      type='text'
                      name='email'
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      placeholder='Email'
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.email}
                      disabled
                    />
                    {touched.email && errors.email && (
                      <div className='fv-plugins-message-container'>
                        <div className='fv-help-block'>{errors.email}</div>
                      </div>
                    )}
                  </div>

                  <div className='col-lg-6 col-md-6 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Sujet</label>

                    <input
                      type='text'
                      name='subject'
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      placeholder='Sujet'
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.subject}
                    />
                    {touched.subject && errors.subject && (
                      <div className='fv-plugins-message-container'>
                        <div className='fv-help-block'>{errors.subject}</div>
                      </div>
                    )}
                  </div>


                </div>
              </div>
            </div>



            <div className='row mb-6'>

              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Message</label>

                <textarea
                  className='form-control border-1 p-0 ps-3 pt-1 pe-10 resize-none min-h-25px'
                  rows={6}
                  placeholder='Message'
                  name='message'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.message}


                ></textarea>
                {touched.message && errors.message && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.message}</div>
                  </div>
                )}
              </div>

            </div>

          </div>

          <div className='card-footer d-flex justify-content-end py-6 px-9'>
            <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
          </div>
        </form>
      </div>
    </div>
  )
}

export default EmailResponse