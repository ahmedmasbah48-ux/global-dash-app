import {ChangeEvent, useEffect, useState} from 'react'
import {useFormik} from 'formik'
import {postNotify, frCustomeErrorNotify, errorNotify} from '@mbs-dev/react-helpers'
import {specialOfferSchema} from '../../helpers/validation/YupSchema'
import {apiUrl} from '../../helpers/Helpers'
import {initSpecialOffer} from '../../helpers/validation/FormikHelper'
import {ProductProps} from '../../helpers/Props'
import {compressAndAppendImage} from '@mbs-dev/react-image-compressor'
import Select from 'react-select'
import makeAnimated from 'react-select/animated'
import CardHeader from '../../components/CardHeader'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'

const AddSpecialOffer: React.FC = () => {
  const [isloading, setIsLoading] = useState(false)
  const {apiRequest} = useApiRequest()

  const formik = useFormik({
    initialValues: initSpecialOffer,
    validationSchema: specialOfferSchema,
    onSubmit: async (values) => {
      setIsLoading(true)
      const formData = new FormData()

      formData.append('title', values.title)

      await compressAndAppendImage(values.image as unknown as File, formData, 'imageFile', 0.4)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/special_offers`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 201) {
          postNotify('Offre spéciale')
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
      <CardHeader target='offer' label='Ajouter Un Blog Image' />

      <div id='offer' className='collapse show'>
        <form onSubmit={formik.handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Title</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Title'
                  {...formik.getFieldProps('title')}
                />
                {formik.touched.title && formik.errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.title}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Image
                </label>
                <input
                  type='file'
                  name='image'
                  accept='.png, .jpg, .jpeg, .webp'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  required
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files && e.target.files[0]) {
                      formik.setFieldValue('image', e.target.files[0])
                    }
                  }}
                />
                {formik.touched.image && formik.errors.image && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.image}</div>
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

export default AddSpecialOffer
