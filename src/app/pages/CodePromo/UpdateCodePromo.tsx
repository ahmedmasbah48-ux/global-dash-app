import { useCallback, useEffect, useState } from 'react'
import { useFormik } from 'formik'
import { useParams } from 'react-router-dom'
import { apiUrl } from '../../helpers/Helpers'
import { codePromoSchema } from '../../helpers/validation/YupSchema'
import { initCodePromo } from '../../helpers/validation/FormikHelper'
import { updateNotify, frCustomeErrorNotify, formatDate } from '@mbs-dev/react-helpers'
import CardHeader from '../../components/CardHeader'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'

const UpdateCodePromo = () => {
  const [isloading, setIsLoading] = useState(false)
  const [status, setStatus] = useState(1)
  const { apiRequest } = useApiRequest()
  const { id } = useParams()

  const formik = useFormik({
    initialValues: initCodePromo,
    validationSchema: codePromoSchema,
    onSubmit: async (values) => {
      setIsLoading(true)
      const data = { ...values, status: status, updatedAt: new Date() }

      const formData = new FormData()
      formData.append('name', values.name)
      formData.append('discount', values.discount)
      formData.append('status', String(data.status))
      formData.append('dateDebut', values.dateDebut)
      formData.append('dateFin', values.dateFin)

      try {

        const response = await apiRequest({
          route: `${apiUrl}/code_promos/${id}`,
          method: 'PUT',
          headers: {
            "Content-Type": "application/json"
          },
          data: data
        })

        if (response.status === 200) {
          updateNotify('Code Promo')
          setIsLoading(false)
          fetchData()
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

  const fetchData = useCallback(async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/code_promos/${id}.json`,
        method: 'GET',
      })
      setValues({
        name: response.data.name,
        discount: response.data.discount,
        dateDebut: formatDate(response.data.dateDebut, undefined, true),
        dateFin: formatDate(response.data.dateFin, undefined, true),
      })

      setStatus(response.data.status)

    } catch {
      frCustomeErrorNotify()
    }
  }, [id, setValues])

  useEffect(() => {
    fetchData()
  }, [])


  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='code-promo' label='Modifier Code Promo' />

      <div id='code-promo' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Code Promo
                </label>
                <input
                  type='text'
                  name='name'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Code Promo'
                  onBlur={(event) => {
                    handleBlur(event)
                  }}
                  onChange={handleChange}
                  value={values.name}
                />
                {touched.name && errors.name && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.name}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Code Discount
                </label>
                <input
                  type='number'
                  name='discount'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Code Discount'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.discount}
                />
                {touched.discount && errors.discount && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.discount}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Code Status
                </label>
                <div className='form-check form-check-custom form-check-solid form-check-info'>
                  <input
                    type='radio'
                    name='status'
                    id='active'
                    className='form-check-input form-check-disponibilite'
                    checked={status === 1}
                    onChange={() => setStatus(1)}
                    onBlur={handleBlur}
                    value={1}
                  />
                  <label htmlFor='active' className='ms-2 col-form-label fs-5 fw-bold'>
                    Active
                  </label>

                  <input
                    type='radio'
                    name='status'
                    id='desactive'
                    className='form-check-input form-check-deactive form-check-disponibilite ms-4'
                    checked={status === 0}
                    onChange={() => setStatus(0)}
                    onBlur={handleBlur}
                    value={0}
                  />
                  <label htmlFor='desactive' className='ms-2  col-form-label fs-5 fw-bold'>
                    Desactive
                  </label>

                </div>
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Date de debut de promo
                </label>
                <input
                  type='date'
                  name='dateDebut'
                  className='form-control form-control-lg form-control-solid'
                  placeholder='Date de debut de promo'
                  min={new Date().toISOString().split('T')[0]}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.dateDebut}
                />
                {touched.dateDebut && errors.dateDebut && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.dateDebut}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Date de fin de promo
                </label>
                <input
                  type='date'
                  name='dateFin'
                  className='form-control form-control-lg form-control-solid'
                  placeholder='Date de fin de promo'
                  min={values.dateDebut}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.dateFin}
                  disabled={!values.dateDebut}

                />
                {touched.dateFin && errors.dateFin && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.dateFin}</div>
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

export default UpdateCodePromo