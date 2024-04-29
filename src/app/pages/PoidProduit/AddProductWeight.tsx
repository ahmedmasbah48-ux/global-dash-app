import { ChangeEvent, useState } from 'react'
import { useFormik } from 'formik'
import { apiUrl, processAndAppendImage } from '../../helpers/Helpers'
import { compressAndAppendImage } from '@mbs-dev/react-image-compressor';
import { postNotify, frCustomeErrorNotify, errorNotify, slugGenerator } from '@mbs-dev/react-helpers'
import { categoryWeightSchema } from '../../helpers/validation/YupSchema'
import { initCategoryWeight } from '../../helpers/validation/FormikHelper';
import useApiRequest from '@mbs-dev/api-request'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'


const AddProductWeight: React.FC = () => {
  const { apiRequest } = useApiRequest()
  const [isloading, setIsLoading] = useState(false)

  const processAndPostData = async (formData: FormData) => {
    try {
      setIsLoading(true)
    
      const response = await apiRequest({
        route: `${apiUrl}/category_weights`,
        method: 'POST',
        data: formData,
      
      })
      if (response.status === 201) {
        postNotify('Poids de produit')
        setIsLoading(false)
      }
  
      setIsLoading(false)
  
  
    } catch {
      frCustomeErrorNotify()
      setIsLoading(false)
  
    }
  }

  const formik = useFormik({
    initialValues: initCategoryWeight,
    validationSchema: categoryWeightSchema,
    onSubmit: async (values) => {
      setIsLoading(true)

      const formData = new FormData()
      formData.append('title', values.title)
      formData.append('priceweight', values.priceweight)
      processAndPostData(formData)
      
    },
  })

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='poid de produit' label='Ajouter une poid de produit' />

      <div id='marque' className='collapse show'>
        <form onSubmit={formik.handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-12 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>Nom de catégorie poid (g)</label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  id='title'
                  placeholder='100g'
                  {...formik.getFieldProps('title')}
                />
                {formik.touched.title && formik.errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.title}</div>
                  </div>
                )}
              </div>
              <div className='col-lg-6 col-md-12 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>Prix par poids </label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='100 &nbsp;€'
                  {...formik.getFieldProps('priceweight')}
                />
                {formik.touched.priceweight && formik.errors.priceweight && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.priceweight}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6'>

              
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

export default AddProductWeight