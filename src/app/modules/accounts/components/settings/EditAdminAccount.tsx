import { FC, useEffect, useState } from 'react'
import { useFormik } from 'formik'
import { updateNotify, errorNotify } from '@mbs-dev/react-helpers';
import { apiUrl } from '../../../../helpers/Helpers';
import { adminInfoSchema, adminPasswordSchema } from '../../../../helpers/validation/YupSchema';
import { initUpdateAdminInfo, initUpdateAdminPassword } from '../../../../helpers/validation/FormikHelper';
import axios from 'axios';
import useApiRequest from '@mbs-dev/api-request'
import SubmitButton from '../../../../components/SubmitButton/SubmitButton';
import CardHeader from '../../../../components/CardHeader';


const EditAdminAccount: FC = () => {

  const [isloading, setIsLoading] = useState(false)
  const [isloadingPass, setIsLoadingPass] = useState(false)
  const [userId, setUserId] = useState<number>()
  const [userEmail, setUserEmail] = useState<string>('')
  const user_token = localStorage.getItem('kt-auth-react-v');
  const { apiRequest } = useApiRequest()

  const fetchUserData = async () => {
    try {
      const response = await axios.get(`${apiUrl}/me`, {
        headers: {
          Authorization: `Bearer ${user_token}`,
        },
      });
      if (response.status === 200) {
        setUserId(response.data.id)
        setUserEmail(response.data.email)
        const meResponse = await apiRequest({
          route: `${apiUrl}/users?id=${response.data.id}`,
          method: 'GET',
        });

        if (meResponse.status === 200) {
          await formik.setValues({
            lastName: meResponse.data[0].lastName,
            firstName: meResponse.data[0].firstName,
            telephone: meResponse.data[0].telephone,
            email: meResponse.data[0].email,
          });
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (user_token) {
      fetchUserData();
    }
  }, [])


  const formik = useFormik({
    initialValues: initUpdateAdminInfo,
    validationSchema: adminInfoSchema,
    onSubmit: async (values) => {

      try {
        setIsLoading(true)
        const response = await apiRequest({
          route: `${apiUrl}/users/${userId}`,
          method: 'PUT',
          headers: {
            "Content-Type": "application/json"
          },
          data: values
        });

        if (response.status === 200) {
          updateNotify("Votre compte")
          setIsLoading(false)
        }
      } catch (error) {
        errorNotify('Something wrong, try again')
        setIsLoading(false)
      }

    },
  })

  const passwordFormik = useFormik({
    initialValues: initUpdateAdminPassword,
    validationSchema: adminPasswordSchema,
    onSubmit: async (values) => {

      try {
        setIsLoadingPass(true)
        const formData = new FormData();
        formData.append('password', values.password);
        formData.append('newpassword', values.newpassword);
        formData.append('email', String(userEmail));

        const response = await apiRequest({
          route: `${apiUrl}/edit-password`,
          method: 'POST',
          data: formData
        });
        if (response.status !== 200) {
          errorNotify('Something wrong, try again')
          setIsLoadingPass(false)
        }

        if (response.status === 200) {
          if (response.data.status === true) {
            updateNotify('Mot de passe est')
            setIsLoadingPass(false)
          }
          else {
            errorNotify(response.data.message)
            setIsLoadingPass(false)
          }
        }

      } catch (error) {
        errorNotify('Something wrong, try again')
        setIsLoadingPass(false)
      }


    },
  })


  return (
    <>
      <div className='card mb-5 mb-xl-10'>
        <CardHeader target='account-info' label='Modifier voter compte' />

        <div id='account-info' className='collapse show'>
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
            </div>

            <div className='card-footer d-flex justify-content-end py-6 px-9'>
              <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
            </div>
          </form>
        </div>
      </div>

      <div className='card mb-5 mb-xl-10'>
        <CardHeader target='account-password' label='Modifier le mot  de passe' />

        <div id='account-password' className='collapse show'>
          <form onSubmit={passwordFormik.handleSubmit} noValidate className='form'>
            <div className='card-body border-top p-9'>

              <div className='row mb-6'>

                <div className='col-lg-6 col-md-6 fv-row'>
                  <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Mot de passe actuel</label>

                  <input
                    type='password'
                    className='form-control form-control-lg form-control-solid'
                    placeholder='Mot de passe actuel'
                    {...passwordFormik.getFieldProps('password')}
                  />
                  {passwordFormik.touched.password && passwordFormik.errors.password && (
                    <div className='fv-plugins-message-container'>
                      <div className='fv-help-block'>{passwordFormik.errors.password}</div>
                    </div>
                  )}
                </div>

              </div>

              <div className='row mb-6'>

                <div className='col-lg-6 col-md-6 fv-row'>
                  <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nouveau mot de passe</label>

                  <input
                    type='password'
                    className='form-control form-control-lg form-control-solid'
                    placeholder='Nouveau mot de passe'
                    {...passwordFormik.getFieldProps('newpassword')}
                  />
                  {passwordFormik.touched.newpassword && passwordFormik.errors.newpassword && (
                    <div className='fv-plugins-message-container'>
                      <div className='fv-help-block'>{passwordFormik.errors.newpassword}</div>
                    </div>
                  )}
                </div>

              </div>

              <div className='row mb-6'>

                <div className='col-lg-6 col-md-6 fv-row'>
                  <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Confirmer le nouveau mot de passe</label>

                  <input
                    type='password'
                    className='form-control form-control-lg form-control-solid'
                    placeholder='Confirmer le nouveau mot de passe'
                    {...passwordFormik.getFieldProps('confirmPassword')}
                  />
                  {passwordFormik.touched.confirmPassword && passwordFormik.errors.confirmPassword && (
                    <div className='fv-plugins-message-container'>
                      <div className='fv-help-block'>{passwordFormik.errors.confirmPassword}</div>
                    </div>
                  )}
                </div>

              </div>
            </div>

            <div className='card-footer d-flex justify-content-end py-6 px-9'>
              <SubmitButton isLoading={isloadingPass} buttonLabel='Enregistrer les modifications' />
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default EditAdminAccount