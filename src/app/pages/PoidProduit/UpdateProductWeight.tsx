import { useState, useEffect } from 'react'
import { useFormik } from 'formik'
import { useParams } from 'react-router-dom'
import { marqueImgUrl, marqueLogoUrl, apiUrl } from '../../helpers/Helpers'
import { updateNotify, frCustomeErrorNotify, errorNotify, slugGenerator } from '@mbs-dev/react-helpers'
import { imageCompressor } from '@mbs-dev/react-image-compressor';
import { categoryWeightSchema } from '../../helpers/validation/YupSchema'
import { initCategoryWeight } from '../../helpers/validation/FormikHelper'
import CardHeader from '../../components/CardHeader'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'

const UpdateProductWeight: React.FC = () => {

  const [isloading, setIsLoading] = useState(false)
  const { id } = useParams()
  const { apiRequest } = useApiRequest()

  const fetchData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/category_weights/${id}.json`,
        method: 'GET',
      })

      if (response.status === 200) {
        await setValues({
          title: response.data.title,
          priceweight: response.data.priceweight,
          
        })
      }

    } catch {
      frCustomeErrorNotify()
    }
  }
  useEffect(() => {
    fetchData()
  }, [])


  const formik = useFormik({
    initialValues: initCategoryWeight,
    validationSchema: categoryWeightSchema,
    onSubmit: async (values) => {

      try {
        const formData = new FormData()
        setIsLoading(true)

        formData.append('title', values.title)
        formData.append('priceweight', values.priceweight)

            const response = await apiRequest({
              route: `${apiUrl}/update-CategoryWeight/${id}`,
              method: 'POST',
              data: formData,
            })

            if (response.status === 200) {
              setIsLoading(false)
              updateNotify('Poid de produit')
            }

      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }

    },
  })

  const {
    values,
    handleChange,
    handleBlur,
    handleSubmit,
    setValues
  } = formik


  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='marque' label='Modifier poid de produit' />

      <div id='marque' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nom de catégorie poid (g)</label>

                <input
                  type='text'
                  name='title'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='100g'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.title}
                />
                {formik.touched.title && formik.errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.title}</div>
                  </div>
                )}
              </div>
              
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Prix par poids</label>

                <input
                  type='text'
                  name='priceweight'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder=' 100 &nbsp;€'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.priceweight}
                />
                {formik.touched.priceweight && formik.errors.priceweight && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.priceweight}</div>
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

export default UpdateProductWeight