import { useState } from 'react'
import { useFormik } from 'formik'
import { postNotify, frCustomeErrorNotify } from '@mbs-dev/react-helpers'
import { initAdmin } from '../../helpers/validation/FormikHelper'
import { apiUrl } from '../../helpers/Helpers'
import { adminSchema } from '../../helpers/validation/YupSchema'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'
import useApiRequest from '@mbs-dev/api-request'



const AddAdmin: React.FC = () => {

  const [isloading, setIsLoading] = useState(false)
  const { apiRequest } = useApiRequest()

  const formik = useFormik({
    initialValues: initAdmin,
    validationSchema: adminSchema,
    onSubmit: async (values) => {
      setIsLoading(true)

      const formData = new FormData()
      formData.append('lastName', values.lastName)
      formData.append('firstName', values.firstName)
      formData.append('telephone', values.telephone)
      formData.append('email', values.email)
      formData.append('password', values.password)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/admin-register`,
          method: 'POST',
          data: formData
        })

        if (response.status === 200) {
          postNotify("Compte d'administrateur")
          setIsLoading(false)
        }
      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }

    },
  })

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='user' label='Ajouter Un Administrateur' />

      <div id='user' className='collapse show'>
        <form onSubmit={formik.handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nom</label>

                <input
                  type='Nom'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='lastName'
                  {...formik.getFieldProps('lastName')}
                />
                {formik.touched.lastName && formik.errors.lastName && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.lastName}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Prenom</label>

                <input
                  type='Prenom'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='firstName'
                  {...formik.getFieldProps('firstName')}
                />
                {formik.touched.firstName && formik.errors.firstName && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.firstName}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6'>

              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Telephone</label>

                <input
                  type='Telephone'
                  className='form-control form-control-lg form-control-solid'
                  placeholder='telephone'
                  {...formik.getFieldProps('telephone')}
                />
                {formik.touched.telephone && formik.errors.telephone && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.telephone}</div>
                  </div>
                )}
              </div>
            </div>


            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Email</label>

                <input
                  type='Email'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='email'
                  {...formik.getFieldProps('email')}
                />
                {formik.touched.email && formik.errors.email && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.email}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6'>

              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Mot de passe</label>

                <input
                  type='password'
                  className='form-control form-control-lg form-control-solid'
                  placeholder='Mot de passe'
                  {...formik.getFieldProps('password')}
                />
                {formik.touched.password && formik.errors.password && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.password}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6 d-none'>

              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Role</label>

                <input
                  type='role'
                  className='form-control form-control-lg form-control-solid'
                  placeholder='ROLE ADMIN'
                  readOnly
                  {...formik.getFieldProps('role')}
                />
                {formik.touched.role && formik.errors.role && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.role}</div>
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

export default AddAdmin